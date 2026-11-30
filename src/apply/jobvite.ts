import type { Page } from 'puppeteer';
import type { Applicant } from '../resume/applicant.js';
import type { ApplyAnswer } from './apply-profile.js';
import { TEXT_BOX, sleep, typeInEntry, type FillReport } from './common.js';
import { choiceAnswer, formFacts, textAnswer, type FormExtra } from './label-form.js';

// Fills a Jobvite application (jobs.jobvite.com/<company>/job/<id>/apply) from résumé data.
//
// No account. The page may open on a "Data Consent" step: one dropdown, "Location of
// Residence and Language". Where exactly one choice covers the United States (or there is
// only one choice) it is selected, which shows the form; a consent text with Accept / Decline
// is the candidate's to answer, and the filler waits for the form.
//
// The form is an AngularJS page of plain controls. Every question is a `.jv-form-field` with a
// `.jv-form-field-label` (`.jv-required-label` = required); field names are random per
// company (`input-yiYcYfwa`), so questions are matched by label. Dropdowns are native
// <select>s. The résumé goes into the first file input (`#file-input-0`, behind the "Select"
// menu of "Add Resume"); the second one is the cover letter and is left alone.
//
// It NEVER submits ("Send Application" is the candidate's).

const HOST = /^jobs\.jobvite\.com$/i;
const JOB_ID = /^[A-Za-z0-9]{6,12}$/;
const NOT_A_COMPANY = /^(?:careers|job|jobs|search|api|static|support)$/i;

/** The application form. A closed job redirects to the job list, whose search filters are `.jv-form-field`s too. */
const FORM = 'form[name="scopeData.applyForm"]';
export const JOBVITE_READY = `${FORM} .jv-form-field input, ${FORM} .jv-form-field select, ${FORM} .jv-form-field textarea`;

/** Any Jobvite job URL (the job page or its /apply page) -> the application form, or null. */
export function jobviteFormUrl(applyUrl: string): string | null {
  let u: URL;
  try { u = new URL(applyUrl); } catch { return null; }
  if (u.protocol !== 'https:' || !HOST.test(u.hostname)) return null;
  const parts = u.pathname.split('/').filter(Boolean);
  if (parts[0]?.toLowerCase() === 'careers') parts.shift();
  const [company, word, id, tail] = parts;
  if (parts.length > 4 || (tail !== undefined && tail !== 'apply')) return null;
  if (!company || NOT_A_COMPANY.test(company) || !/^[A-Za-z0-9_-]+$/.test(company) || word !== 'job' || !id || !JOB_ID.test(id)) return null;
  return `https://jobs.jobvite.com/${company}/job/${id}/apply`;
}

/** The one residence choice that covers the United States, or null when it is not clear. */
export function residenceChoice(options: string[]): string | null {
  if (options.length === 1) return options[0];
  const us = options.filter((o) => /\b(?:US|USA|U\.S\.A?\.?|United States|America|Americas)\b/.test(o) && !/\b(?:outside|non|except|excluding)\b/i.test(o));
  if (us.length === 1) return us[0];
  const all = options.filter((o) => /^(?:all|global|worldwide|rest of (?:the )?world|other)\b/i.test(o.trim()));
  return us.length === 0 && all.length === 1 ? all[0] : null;
}

/** Get past the "Data Consent" location dropdown, then wait for the form. */
export async function openJobviteForm(page: Page): Promise<void> {
  // Shown, not merely present: a hidden form must not count as open.
  const formShown = () => page.evaluate((sel) => [...document.querySelectorAll(sel)].some((e) => (e as HTMLElement).offsetParent !== null), JOBVITE_READY);
  for (let t = 0; t < 20 && !(await formShown()) && !(await page.$('#jv-country-select')); t++) await sleep(500);
  if (await formShown()) return;
  const options: string[] = await page.evaluate(() =>
    [...((document.querySelector('#jv-country-select') as HTMLSelectElement | null)?.options ?? [])].filter((o) => o.value).map((o) => o.text.trim()));
  const pick = residenceChoice(options);
  if (pick) {
    await page.evaluate((text) => {
      const s = document.querySelector('#jv-country-select') as HTMLSelectElement;
      const o = [...s.options].find((x) => x.value && x.text.trim() === text);
      if (!o) return;
      s.value = o.value;
      s.dispatchEvent(new Event('change', { bubbles: true }));
    }, pick);
  }
  // A consent text with Accept / Decline may follow: that answer is the candidate's. Wait for
  // the form (a few seconds when none is asked, up to 5 minutes when one is).
  for (let t = 0; t < 600 && !page.isClosed(); t++) {
    if (await formShown().catch(() => false)) return;
    if (t === 16 && !(await page.$('#jv-country-select').catch(() => null))) return;
    await sleep(500);
  }
}

type Kind = 'text' | 'select' | 'radio' | 'checkbox' | 'other';
interface Entry { i: number; label: string; required: boolean; kind: Kind; options: string[]; empty: boolean }

async function readEntries(page: Page): Promise<Entry[]> {
  return page.evaluate((textBox, form) => {
    const blocks = [...document.querySelectorAll(`${form} .jv-form-field`)]
      .filter((b, _, all) => !all.some((o) => o !== b && b.contains(o)) && (b as HTMLElement).offsetParent !== null);
    const optionText = (x: Element) => {
      const id = (x as HTMLInputElement).id;
      const own = id ? document.querySelector(`label[for="${CSS.escape(id)}"]`) : null;
      return ((own ?? x.closest('label')) as HTMLElement | null)?.innerText.replace(/\s+/g, ' ').trim() || (x as HTMLInputElement).value.trim();
    };
    return blocks.map((b, i) => {
      b.setAttribute('data-jq-entry', String(i));
      const labelEl = (b.querySelector('.jv-form-field-label, legend') ?? b.querySelector('label')) as HTMLElement | null;
      const label = (labelEl?.innerText ?? '').replace(/\*/g, '').replace(/\s+/g, ' ').trim();
      const select = b.querySelector('select') as HTMLSelectElement | null;
      const text = b.querySelector(textBox) as HTMLInputElement | null;
      const ticks = [...b.querySelectorAll('input[type=radio], input[type=checkbox]')] as HTMLInputElement[];
      let kind = 'other';
      if (select) kind = 'select';
      else if (b.querySelector('input[type=radio]')) kind = 'radio';
      else if (b.querySelector('input[type=checkbox]')) kind = 'checkbox';
      else if (text) kind = 'text';
      const options = select ? [...select.options].filter((o) => o.value).map((o) => o.text.trim()) : ticks.map(optionText);
      const empty = select ? !select.value : ticks.length ? !ticks.some((x) => x.checked) : !text || !text.value.trim();
      return {
        i, label, kind: kind as never, options, empty,
        required: !!b.querySelector('.jv-required-label, [required], [aria-required="true"]'),
      };
    });
  }, TEXT_BOX, FORM);
}

/** Choose a <select> option by its text; fires change like a user would (AngularJS listens). */
async function selectOption(page: Page, i: number, text: string): Promise<boolean> {
  return page.evaluate((idx, t) => {
    const s = document.querySelector(`[data-jq-entry="${idx}"] select`) as HTMLSelectElement | null;
    const o = s && [...s.options].find((x) => x.value && x.text.trim() === t);
    if (!s || !o) return false;
    s.value = o.value;
    s.dispatchEvent(new Event('input', { bubbles: true }));
    s.dispatchEvent(new Event('change', { bubbles: true }));
    return s.value === o.value;
  }, i, text);
}

/** Tick the radio whose label is `text`, with a DOM click, and confirm it stuck. */
async function tick(page: Page, i: number, text: string): Promise<boolean> {
  return page.evaluate((idx, t) => {
    const optionText = (x: Element) => {
      const id = (x as HTMLInputElement).id;
      const own = id ? document.querySelector(`label[for="${CSS.escape(id)}"]`) : null;
      return ((own ?? x.closest('label')) as HTMLElement | null)?.innerText.replace(/\s+/g, ' ').trim() || (x as HTMLInputElement).value.trim();
    };
    const x = [...document.querySelectorAll(`[data-jq-entry="${idx}"] input[type=radio]`)].find((el) => optionText(el) === t) as HTMLInputElement | undefined;
    if (!x) return false;
    if (!x.checked) x.click();
    return x.checked;
  }, i, text);
}

export async function fillJobvite(page: Page, a: Applicant, resumePath: string | undefined, answers: ApplyAnswer[], extra: FormExtra): Promise<FillReport> {
  const report: FillReport = { filled: [], failed: [], needsYou: [], resumeUploaded: false };
  const ok = (field: string, value: string) => report.filled.push({ field, value });
  const bad = (field: string, value: string, reason: string) => report.failed.push({ field, value, reason });

  await page.waitForSelector(JOBVITE_READY, { timeout: 30_000 });

  // Résumé first: Jobvite parses it and may pre-fill the contact fields, which ours overwrite.
  if (resumePath) {
    const file = await page.$('#attachResume input[type=file], #file-input-0');
    if (file) {
      try {
        await (file as unknown as { uploadFile(p: string): Promise<void> }).uploadFile(resumePath);
        for (let t = 0; t < 40 && !report.resumeUploaded; t++) {
          await sleep(500);
          report.resumeUploaded = await page.evaluate(() => !!document.querySelector('#attachResume .jv-file-list li, #attachResume .jv-file-list a'));
        }
        if (!report.resumeUploaded) bad('Résumé', resumePath, 'the form did not show the uploaded file');
        else await sleep(1500);
      } catch (err) {
        bad('Résumé', resumePath, (err as Error).message);
      }
    }
  }

  const facts = formFacts(a, answers, extra);
  const seen = new Set<string>();
  for (let pass = 0; pass < 3; pass++) {
    const entries = (await readEntries(page)).filter((e) => e.label && !seen.has(e.label));
    if (!entries.length) break;
    for (const e of entries) {
      seen.add(e.label);
      try {
        if (e.kind === 'text') {
          const v = textAnswer(e.label, facts);
          if (!v) continue;
          if (await typeInEntry(page, e.i, TEXT_BOX, v)) ok(e.label, v); else bad(e.label, v, 'field not found');
        } else if (e.kind === 'select' || e.kind === 'radio') {
          const { pick, wanted } = choiceAnswer(e.label, e.options, facts);
          if (!pick) {
            if (wanted) bad(e.label, wanted, 'no option clearly matches your answer');
            continue;
          }
          const done = e.kind === 'select' ? await selectOption(page, e.i, pick) : await tick(page, e.i, pick);
          if (done) ok(e.label, pick); else bad(e.label, pick, 'option not found');
        }
        // checkbox (consent, multi-choice) and other: left for the candidate.
      } catch (err) {
        bad(e.label, '', (err as Error).message.slice(0, 120));
      }
    }
    await sleep(400);
  }

  report.needsYou = [...new Set((await readEntries(page)).filter((e) => e.required && e.empty && e.label).map((e) => e.label))];
  if (resumePath && !report.resumeUploaded && await page.$('#attachResume')) report.needsYou.unshift('Add Resume');
  return report;
}
