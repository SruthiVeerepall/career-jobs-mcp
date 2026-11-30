import type { Page } from 'puppeteer';
import type { Applicant } from '../resume/applicant.js';
import type { ApplyAnswer } from './apply-profile.js';
import { TEXT_BOX, norm, sleep, typeInEntry, type FillReport } from './common.js';
import { choiceAnswer, formFacts, textAnswer, type FormExtra } from './label-form.js';

// Fills a BambooHR application (<company>.bamboohr.com/careers/<id>) from résumé data.
//
// No account. The job page shows the form (`#job-application-form`) after "Apply for This
// Job". Every question is a `[data-fabric-component$="InputWrapper"]` with a <label>; the
// standard ones have fixed names (firstName, lastName, email, phone, streetAddress.value,
// city.value, state.value, zip.value, countryId.value, desiredPay, websiteUrl, linkedinUrl)
// and custom ones do not, so all are matched by label. Dropdowns are a button
// (`aria-haspopup=listbox`) over a hidden <select> with no options: the list exists only
// while open, so it is opened, read, and an option clicked.
//
// `nickname_…` ("Please leave this field blank", inside an aria-hidden box) is a honeypot and
// is never touched. Street address, ZIP, desired pay and date available are not on a résumé
// and are left. reCAPTCHA and "Submit Application" are the candidate's.
//
// It NEVER submits.

const HOST = /^([a-z0-9][a-z0-9-]*)\.bamboohr\.com$/i;
const NOT_A_COMPANY = /^(?:www|app|api|resources|images|static|cdn|documentation|partners|help|marketplace)$/i;

const FORM = '#job-application-form';
export const BAMBOO_READY = `${FORM} input[name="firstName"]`;

/** A BambooHR job page -> the page holding its application form, or null. */
export function bambooFormUrl(applyUrl: string): string | null {
  let u: URL;
  try { u = new URL(applyUrl); } catch { return null; }
  const company = u.hostname.match(HOST)?.[1];
  if (u.protocol !== 'https:' || !company || NOT_A_COMPANY.test(company)) return null;
  const id = u.pathname.match(/^\/(?:careers|jobs)\/(\d{1,9})\/?$/)?.[1]
    ?? (/^\/jobs\/view\.php$/.test(u.pathname) ? u.searchParams.get('id')?.match(/^\d{1,9}$/)?.[0] : undefined);
  return id ? `https://${company.toLowerCase()}.bamboohr.com/careers/${id}` : null;
}

/**
 * Press "Apply for This Job", which swaps the description for the form.
 *
 * The job page loads twice (it navigates to itself a second or so after the first load), and
 * the second load can land after the button was pressed, wiping the form: a fill then found
 * no questions, or died on a detached frame. So the form must still be there a moment later.
 */
export async function openBambooForm(page: Page): Promise<void> {
  const ready = () => page.$(BAMBOO_READY).then((el) => !!el).catch(() => false);
  for (let t = 0; t < 30; t++) {
    if (await ready()) {
      await sleep(1500);
      if (await ready()) return;
      continue;
    }
    const pressed = await page.evaluate(() => {
      const b = [...document.querySelectorAll('button')].find((x) => /^apply for this job$/i.test((x as HTMLElement).innerText.trim())) as HTMLElement | undefined;
      b?.click();
      return !!b;
    }).catch(() => false);
    await sleep(pressed ? 1500 : 500);
  }
}

type Kind = 'text' | 'select' | 'other';
interface Entry { i: number; label: string; name: string; required: boolean; kind: Kind; empty: boolean; /** What a dropdown shows now. */ value: string }

async function readEntries(page: Page): Promise<Entry[]> {
  return page.evaluate((form, textBox) => {
    const blocks = [...document.querySelectorAll(`${form} [data-fabric-component$="InputWrapper"]`)]
      .filter((b) => !b.closest('[aria-hidden="true"]') && (b as HTMLElement).offsetParent !== null);
    return blocks.map((b, i) => {
      b.setAttribute('data-jq-entry', String(i));
      const raw = (b.querySelector('label') as HTMLElement | null)?.innerText ?? '';
      const label = raw.replace(/\*/g, '').replace(/\s+/g, ' ').trim();
      const listButton = b.querySelector('button[aria-haspopup="listbox"]') as HTMLElement | null;
      const text = b.querySelector(textBox) as HTMLInputElement | null;
      const kind = listButton ? 'select' : text ? 'text' : 'other';
      return {
        i, label, kind: kind as never,
        value: listButton?.innerText.replace(/s+/g, ' ').trim() ?? '',
        name: (text ?? (b.querySelector('select') as HTMLSelectElement | null))?.name ?? '',
        required: /\*/.test(raw) || !!b.querySelector('[required]'),
        // The hidden <select> never holds the choice; the button shows it ("–Select–" = none).
        empty: listButton ? /^[–—-]?s*selects*[–—-]?$/i.test(listButton.innerText.replace(/s+/g, ' ').trim()) || !listButton.innerText.trim() : !text || !text.value.trim(),
      };
    });
  }, FORM, TEXT_BOX);
}

const OPTION = '[role="option"], [role="menuitem"]';

/** Open the dropdown of block `i` and return its options (the list stays open). */
async function openList(page: Page, i: number): Promise<string[]> {
  const button = await page.$(`[data-jq-entry="${i}"] button[aria-haspopup="listbox"]`);
  if (!button) return [];
  await button.evaluate((b) => (b as HTMLElement).scrollIntoView({ block: 'center' }));
  await button.click();
  for (let t = 0; t < 20; t++) {
    await sleep(200);
    const options: string[] = await page.evaluate((sel) =>
      [...document.querySelectorAll(sel)].filter((o) => (o as HTMLElement).offsetParent !== null).map((o) => (o as HTMLElement).innerText.replace(/\s+/g, ' ').trim()).filter(Boolean), OPTION);
    if (options.length) return options;
  }
  return [];
}

async function closeList(page: Page, i: number): Promise<void> {
  const open = await page.$(`[data-jq-entry="${i}"] button[aria-haspopup="listbox"][aria-expanded="true"]`);
  if (open) { await open.click().catch(() => {}); await sleep(200); }
}

/** Click the open list's option with this text; true when the hidden <select> took a value. */
async function clickOption(page: Page, i: number, text: string): Promise<boolean> {
  const clicked = await page.evaluate((sel, t) => {
    const o = [...document.querySelectorAll(sel)].find((x) => (x as HTMLElement).offsetParent !== null && (x as HTMLElement).innerText.replace(/\s+/g, ' ').trim() === t) as HTMLElement | undefined;
    if (!o) return false;
    o.scrollIntoView({ block: 'nearest' });
    o.click();
    return true;
  }, OPTION, text);
  if (!clicked) return false;
  for (let t = 0; t < 10; t++) {
    await sleep(200);
    const shown = await page.evaluate((idx) => (document.querySelector(`[data-jq-entry="${idx}"] button[aria-haspopup="listbox"]`) as HTMLElement | null)?.innerText.replace(/\s+/g, ' ').trim() ?? '', i);
    if (shown.includes(text)) return true;
  }
  return false;
}

export async function fillBamboo(page: Page, a: Applicant, resumePath: string | undefined, answers: ApplyAnswer[], extra: FormExtra): Promise<FillReport> {
  const report: FillReport = { filled: [], failed: [], needsYou: [], resumeUploaded: false };
  const ok = (field: string, value: string) => report.filled.push({ field, value });
  const bad = (field: string, value: string, reason: string) => report.failed.push({ field, value, reason });

  await page.waitForSelector(BAMBOO_READY, { timeout: 30_000 });

  const uploaded = () => page.evaluate((form) => !!(document.querySelector(`${form} input[name="resumeFileId"]`) as HTMLInputElement | null)?.value, FORM);
  if (resumePath) {
    // The first file input is the résumé (a cover letter input, when asked for, follows it).
    const file = await page.$(`${FORM} input[type=file]`);
    if (file) {
      try {
        await (file as unknown as { uploadFile(p: string): Promise<void> }).uploadFile(resumePath);
        for (let t = 0; t < 40 && !report.resumeUploaded; t++) { await sleep(500); report.resumeUploaded = await uploaded(); }
        if (!report.resumeUploaded) bad('Resume', resumePath, 'the form did not accept the file');
      } catch (err) {
        bad('Resume', resumePath, (err as Error).message);
      }
    }
  }

  const facts = formFacts(a, answers, extra);
  const seen = new Set<string>();
  for (let pass = 0; pass < 3; pass++) {
    // Country first: choosing a country empties State.
    const entries = (await readEntries(page)).filter((e) => e.label && !seen.has(`${e.name}|${e.label}`))
      .sort((x, y) => Number(/^country$/i.test(y.label)) - Number(/^country$/i.test(x.label)));
    if (!entries.length) break;
    for (const e of entries) {
      seen.add(`${e.name}|${e.label}`);
      try {
        if (e.kind === 'text') {
          const v = textAnswer(e.label, facts);
          if (!v) continue;
          if (await typeInEntry(page, e.i, TEXT_BOX, v)) ok(e.label, v); else bad(e.label, v, 'field not found');
        } else if (e.kind === 'select') {
          const options = await openList(page, e.i);
          const { pick, wanted } = choiceAnswer(e.label, options, facts);
          // Already showing that answer (Country is pre-set from the visitor's location):
          // picking it again would empty State.
          if (pick && !e.empty && norm(e.value) === norm(pick)) { await closeList(page, e.i); continue; }
          if (!pick) {
            await closeList(page, e.i);
            if (wanted && e.empty) bad(e.label, wanted, options.length ? 'no option clearly matches your answer' : 'the list did not open');
            continue;
          }
          if (await clickOption(page, e.i, pick)) ok(e.label, pick);
          else { await closeList(page, e.i); bad(e.label, pick, 'option not found'); }
        }
      } catch (err) {
        bad(e.label, '', (err as Error).message.slice(0, 120));
      }
    }
    await sleep(400);
  }

  report.needsYou = [...new Set((await readEntries(page)).filter((e) => e.required && e.empty && e.label).map((e) => e.label))];
  if (!report.resumeUploaded && await page.$(`${FORM} input[type=file][required]`) && !(await uploaded())) report.needsYou.unshift('Resume');
  return report;
}
