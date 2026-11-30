import type { Page } from 'puppeteer';
import type { Applicant } from '../resume/applicant.js';
import type { ApplyAnswer } from './apply-profile.js';
import { norm, sleep, type FillReport } from './common.js';
import { choiceAnswer, formFacts, textAnswer, type FormExtra } from './label-form.js';

// Fills a Rippling ATS application (ats.rippling.com/<board>/jobs/<job id>) from résumé data.
//
// No account. "Apply now" on the job page opens the form (…/apply?…&step=application). Field
// names are random per page load, so every question is found by its label: a
// `<span id="field-N-label">` and the control whose `aria-labelledby` names it (a `*` span
// next to the label = required). Controls:
//   text      <input data-input="first_name|last_name|email|current_company|phone_number|…">
//   list      `[role=combobox]`, either a <div> (click, then `[role=option]`) or a searchable
//             <input>; options exist only while the list is open
//   location  a type-ahead <input> inside `[data-testid=location]`: type the city, pick the
//             result in the résumé's state
//   résumé    <input data-testid="input-resume" type="File">; Rippling parses it and pre-fills
//             the contact fields, which ours overwrite
// The phone's country code list (already "+1 US") and radio groups (SMS consent) are left
// alone; consent is never answered.
//
// It NEVER submits ("Apply" at the bottom is the candidate's).

const HOST = /^ats\.rippling\.com$/i;
const JOB_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const RIPPLING_READY = 'form input[data-testid="input-first_name"], form input[data-testid="input-email"]';

/** A Rippling job URL (the job page or its apply page) -> the job page that opens the form, or null. */
export function ripplingFormUrl(applyUrl: string): string | null {
  let u: URL;
  try { u = new URL(applyUrl); } catch { return null; }
  if (u.protocol !== 'https:' || !HOST.test(u.hostname)) return null;
  const parts = u.pathname.split('/').filter(Boolean);
  if (/^[a-z]{2}-[a-z]{2}$/i.test(parts[0] ?? '') && parts[2] === 'jobs') parts.shift();
  const [board, word, id] = parts;
  if (!board || !/^[A-Za-z0-9_-]+$/.test(board) || word !== 'jobs' || !id || !JOB_ID.test(id)) return null;
  return `https://ats.rippling.com/${board}/jobs/${id.toLowerCase()}`;
}

/** Press "Apply now" on the job page. */
export async function openRipplingForm(page: Page): Promise<void> {
  for (let t = 0; t < 30; t++) {
    if (await page.$(RIPPLING_READY)) return;
    const pressed = await page.evaluate(() => {
      const b = [...document.querySelectorAll('button, a')].find((x) => /^apply now$/i.test((x as HTMLElement).innerText.trim())) as HTMLElement | undefined;
      b?.click();
      return !!b;
    });
    await sleep(pressed ? 1500 : 500);
  }
}

type Kind = 'text' | 'list' | 'location' | 'file' | 'other';
interface Question { i: number; label: string; required: boolean; kind: Kind; empty: boolean }

async function readQuestions(page: Page): Promise<Question[]> {
  return page.evaluate(() => {
    for (const el of document.querySelectorAll('[data-jq-q]')) el.removeAttribute('data-jq-q');
    const out: { i: number; label: string; required: boolean; kind: string; empty: boolean }[] = [];
    const labels = [...document.querySelectorAll('form span[id$="-label"]')] as HTMLElement[];
    for (const span of labels) {
      const label = span.innerText.replace(/\s+/g, ' ').trim();
      if (!label || span.offsetParent === null) continue;
      const control = [...document.querySelectorAll(`form [aria-labelledby~="${CSS.escape(span.id)}"]`)]
        .find((c) => c.matches('input, textarea, [role=combobox], label')) as HTMLElement | undefined;
      if (!control) continue;
      const input = control as HTMLInputElement;
      let kind = 'other';
      let empty = true;
      if (control.matches('label')) {
        kind = 'file';
        const total = control.parentElement?.querySelector('[data-testid="screen-reader-only"]')?.textContent ?? '';
        empty = /\b0 file/.test(total) || !total;
      } else if (control.closest('[data-testid="location"]')) {
        kind = 'location';
        empty = !input.value.trim();
      } else if (control.matches('[role=combobox]')) {
        kind = 'list';
        empty = control.matches('input') ? !input.value.trim() : /^select\b/i.test(control.innerText.trim()) || !control.innerText.trim();
      } else if (control.matches('input, textarea')) {
        kind = 'text';
        empty = !input.value.trim();
      }
      const i = out.length;
      control.setAttribute('data-jq-q', String(i));
      const star = span.parentElement ? [...span.parentElement.children].some((c) => c !== span && c.textContent?.trim() === '*') : false;
      out.push({ i, label, kind, empty, required: star || control.getAttribute('aria-required') === 'true' });
    }
    // The employer's own questions have no label element: the question is the paragraph just
    // before the field ("Do you now, or would you in the future, require sponsorship…").
    for (const box of document.querySelectorAll('form [data-testid^="customQuestions."]')) {
      const control = box.querySelector('[role=combobox], textarea, input:not([type=radio]):not([type=checkbox]):not([type=file]):not([type=hidden])') as HTMLElement | null;
      if (!control || control.hasAttribute('data-jq-q') || control.offsetParent === null) continue;
      const field = box.closest('[data-testid="field"]');
      const label = ((field?.previousElementSibling as HTMLElement | null)?.innerText ?? '').replace(/\s+/g, ' ').trim();
      if (!label) continue;
      const input = control as HTMLInputElement;
      const list = control.matches('[role=combobox]');
      const empty = control.matches('input, textarea') ? !input.value.trim() : /^select\b/i.test(control.innerText.trim()) || !control.innerText.trim();
      const i = out.length;
      control.setAttribute('data-jq-q', String(i));
      out.push({ i, label, kind: list ? 'list' : 'text', empty, required: control.getAttribute('aria-required') === 'true' });
    }
    return out;
  }) as Promise<Question[]>;
}

const control = (i: number) => `[data-jq-q="${i}"]`;
const OPTION = '[role="option"]';

async function visibleOptions(page: Page): Promise<string[]> {
  return page.evaluate((sel) => [...document.querySelectorAll(sel)].filter((o) => (o as HTMLElement).offsetParent !== null)
    .map((o) => (o as HTMLElement).innerText.replace(/\s+/g, ' ').trim()).filter(Boolean), OPTION);
}

async function typeInto(page: Page, i: number, value: string): Promise<boolean> {
  const el = await page.$(control(i));
  if (!el) return false;
  await el.evaluate((e) => (e as HTMLElement).scrollIntoView({ block: 'center' }));
  await el.click({ clickCount: 3 });
  await page.keyboard.press('Backspace');
  await el.type(value, { delay: 10 });
  return true;
}

/** Open list `i` and return its options (the list stays open). */
async function openList(page: Page, i: number): Promise<string[]> {
  const el = await page.$(control(i));
  if (!el) return [];
  await el.evaluate((e) => (e as HTMLElement).scrollIntoView({ block: 'center' }));
  await el.click();
  let last = '';
  for (let t = 0; t < 20; t++) {
    await sleep(200);
    const options = await visibleOptions(page);
    if (options.length && options.join('|') === last) return options;
    last = options.join('|');
  }
  return visibleOptions(page);
}

async function listOpen(page: Page, i: number): Promise<boolean> {
  return page.evaluate((sel) => document.querySelector(sel)?.getAttribute('aria-expanded') === 'true', control(i));
}

/** Close an open list without choosing (Escape; checked). */
async function closeList(page: Page, i: number): Promise<void> {
  if (!(await listOpen(page, i))) return;
  await page.keyboard.press('Escape');
  await sleep(200);
}

async function clickOption(page: Page, text: string): Promise<boolean> {
  return page.evaluate((sel, t) => {
    const o = [...document.querySelectorAll(sel)].find((x) => (x as HTMLElement).offsetParent !== null && (x as HTMLElement).innerText.replace(/\s+/g, ' ').trim() === t) as HTMLElement | undefined;
    if (!o) return false;
    o.scrollIntoView({ block: 'nearest' });
    o.click();
    return true;
  }, OPTION, text);
}

async function shownValue(page: Page, i: number): Promise<string> {
  return page.evaluate((sel) => {
    const c = document.querySelector(sel) as HTMLInputElement | null;
    return (c?.matches('input') ? c.value : c?.innerText ?? '').replace(/\s+/g, ' ').trim();
  }, control(i));
}

/** The type-ahead result for this city in this state: "Denver, CO, USA" / "Denver, Colorado, United States". */
export function locationResult(options: string[], city: string, state?: string, stateName?: string): string | null {
  const hits = options.filter((o) => {
    const parts = o.split(',').map((x) => norm(x));
    if (parts[0] !== norm(city)) return false;
    if (!state) return true;
    return parts.slice(1).some((p) => p === norm(state) || (!!stateName && p === norm(stateName)));
  });
  return hits.length >= 1 && (state || hits.length === 1) ? hits[0] : null;
}

async function pickLocation(page: Page, i: number, city: string, state?: string, stateName?: string): Promise<string | null> {
  if (!(await typeInto(page, i, city))) return null;
  for (let t = 0; t < 30; t++) {
    await sleep(250);
    const best = locationResult(await visibleOptions(page), city, state, stateName);
    if (!best) continue;
    if (!(await clickOption(page, best))) continue;
    await sleep(400);
    const shown = await shownValue(page, i);
    return shown && norm(shown).startsWith(norm(city)) ? shown : null;
  }
  await closeList(page, i);
  return null;
}

export async function fillRippling(page: Page, a: Applicant, resumePath: string | undefined, answers: ApplyAnswer[], extra: FormExtra): Promise<FillReport> {
  const report: FillReport = { filled: [], failed: [], needsYou: [], resumeUploaded: false };
  const ok = (field: string, value: string) => report.filled.push({ field, value });
  const bad = (field: string, value: string, reason: string) => report.failed.push({ field, value, reason });

  await page.waitForSelector(RIPPLING_READY, { timeout: 30_000 });

  if (resumePath) {
    const file = await page.$('form input[data-testid="input-resume"]');
    if (file) {
      try {
        await (file as unknown as { uploadFile(p: string): Promise<void> }).uploadFile(resumePath);
        report.resumeUploaded = true;
        // Rippling parses the résumé and writes into the contact fields; let it finish first.
        await sleep(5000);
      } catch (err) {
        bad('Résumé', resumePath, (err as Error).message);
      }
    }
  }

  const facts = formFacts(a, answers, extra);
  const seen = new Set<string>();
  for (let pass = 0; pass < 3; pass++) {
    const todo = (await readQuestions(page)).filter((q) => !seen.has(q.label));
    if (!todo.length) break;
    for (const first of todo) {
      seen.add(first.label);
      // Indexes move when a question appears, so find this label again.
      const q = (await readQuestions(page)).find((x) => x.label === first.label);
      if (!q) continue;
      try {
        if (q.kind === 'text') {
          const v = textAnswer(q.label, facts);
          if (!v) continue;
          if (await typeInto(page, q.i, v)) ok(q.label, v); else bad(q.label, v, 'field not found');
        } else if (q.kind === 'location') {
          if (!facts.city) continue;
          const got = await pickLocation(page, q.i, facts.city, facts.state, facts.stateName);
          if (got) ok(q.label, got); else bad(q.label, [facts.city, facts.state].filter(Boolean).join(', '), 'no matching location');
        } else if (q.kind === 'list') {
          const options = await openList(page, q.i);
          const { pick, wanted } = choiceAnswer(q.label, options, facts);
          if (!pick) {
            await closeList(page, q.i);
            if (wanted && q.empty) bad(q.label, wanted, options.length ? 'no option clearly matches your answer' : 'the list did not open');
            continue;
          }
          if (await clickOption(page, pick)) { await sleep(300); ok(q.label, pick); }
          else { await closeList(page, q.i); bad(q.label, pick, 'option not found'); }
        }
        // file (uploaded above) and other: left alone.
      } catch (err) {
        bad(q.label, '', (err as Error).message.slice(0, 120));
      }
    }
    await sleep(400);
  }

  report.needsYou = [...new Set((await readQuestions(page)).filter((q) => q.required && q.empty).map((q) => q.label))];
  return report;
}
