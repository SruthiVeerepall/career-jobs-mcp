// Years of experience a job DESCRIPTION asks for ("8+ years of experience with Java").
//
// The title filter only knows rank words (Staff, Principal…), so a plain "Software Engineer"
// asking for 10 years passes it. This reads the number out of the description so every
// output can show it and filter on it. It never drops a job by itself.
//
// The traps, each pinned in test/experience-requirement.test.mjs:
//   - Years that are not a requirement: the company's age ("for over 40 years"), a minimum
//     age ("18 years of age"), "4-year degree", "within the last 2 years", vesting, salary.
//     So a number counts only next to experience wording, in a sentence about the candidate.
//   - Several numbers. "8+ years overall, 3+ with Kafka" asks for 8; "BS and 8 years, or MS
//     and 6" asks most candidates for 8. The answer is the largest required number.
//   - Substitutes. "…or 12 years of experience in lieu of a degree" is not what the job
//     asks of a graduate, so it is used only when nothing else is stated.
//   - Nice-to-haves. A number under "Preferred Qualifications" is used only when the
//     description has no required one.

import { preferredSpans } from '../resume/jd-match.js';

export interface YearsRequirement {
  /** Minimum years the description asks for; null when it states none (or was unreadable). */
  years: number | null;
  /** The sentence the number came from, trimmed, so a wrong reading can be spotted. */
  evidence?: string;
}

const WORDS: Record<string, number> = {
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
  eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, twenty: 20,
};
const WORD = Object.keys(WORDS).join('|');
const UNIT = '(?:years?|yrs?)';

/** "five (5) years", "three to five years" → digits, only where a year count follows. */
const WORD_NUMBER = new RegExp(
  `\\b(${WORD})\\b(?=\\s*(?:\\(\\s*\\d{1,2}\\s*\\))?\\s*\\+?\\s*(?:(?:-|to)\\s*(?:\\d{1,2}|${WORD})\\s*\\+?\\s*)?(?:or\\s+more\\s+|plus\\s+)?${UNIT}\\b)`,
  'gi',
);

/** `8+ years`, `3-5 years`, `5 to 7 yrs`, `2 or more years`. Group 1 = the minimum. */
const YEARS = new RegExp(
  `(\\d{1,2})(?:\\.\\d)?\\s*\\+?\\s*(?:(?:-|to)\\s*\\d{1,2}(?:\\.\\d)?\\s*\\+?\\s*)?(?:or\\s+more\\s+|plus\\s+)?${UNIT}\\b'?`,
  'gi',
);

const MAX_YEARS = 20;

/** Experience wording after the number: "years of professional Java experience". */
const AFTER_EXPERIENCE = /^[^.;]{0,90}?\b(?:experienc\w*|exp\b|background|track\s+record|expertise|tenure)/i;
/** No "experience" word, but still the candidate's: "5+ years building APIs", "3 years in a similar role". */
const AFTER_ACTIVITY =
  /^\s*(?:of\s+)?(?:(?:hands[- ]on|professional|relevant|related|industry|full[- ]time|post[- ]\w+|progressive|demonstrated|proven|recent|solid|strong|direct|practical|commercial)\s+)*(?:\w+ing\b|in\s+(?:an?\s+|the\s+)?(?:\w+\s+){0,3}?(?:role|field|industry|position|capacity|environment|engineering|development)\b|as\s+an?\s)/i;
/** The field itself stands for the experience: "5+ years of Java development", "8+ yrs development in any language". */
const AFTER_FIELD = /^\s*(?:(?:of|in)\s+[^.;,]{0,60}?|(?:\w+\s+){0,2})\b(?:development|engineering|programming)\b/i;
/** Experience wording before the number: "Experience: 5+ years", "experience of at least 5 years",
 *  or further back when the number is bracketed: "Experience building microservices and APIs (7+ yrs)". */
const BEFORE_EXPERIENCE = /\b(?:experienc\w*|exp)\b(?:[^.;]{0,40}|[^.;]{0,110}\(\s*)$/i;

/** Not a count of experience at all. */
const AFTER_NOT_EXPERIENCE =
  /^\s*(?:of\s+age|old|ago|degrees?|college|university|programs?|vesting|cliff|contract|term|warranty|plan|roadmap|vision|strategy|horizon|of\s+service|running)\b/i;
const BEFORE_NOT_EXPERIENCE =
  /\b(?:(?:past|last|previous|prior|next|coming|every|each|after|within|first)\s+(?:the\s+)?|up\s+to\s+|less\s+than\s+|fewer\s+than\s+|under\s+|no\s+more\s+than\s+|maximum\s+(?:of\s+)?|age\s+(?:of\s+)?)$/i;

/** The employer talking about itself ("With over 40 years of experience, we help…"). */
const ABOUT_EMPLOYER =
  /\b(?:our|we|we've|us|company|firm|organization|founded|established|since\s+(?:19|20)\d\d|history|legacy|heritage|leader\s+in|clients|customers|combined|collective\w*)\b/i;
const ABOUT_CANDIDATE =
  /\b(?:you|your|you'll|you've|candidates?|applicants?|must|requir\w*|minimum|at\s+least|qualif\w*|needs?|should|ideal\w*|looking\s+for|seeking|bring|possess\w*|preferred|desired)\b/i;

/** The number is what replaces something else (a degree), not the main ask. */
const SUBSTITUTE =
  /\bin\s+lieu\b|\binstead\s+of\b|\bwithout\s+an?\s+(?:\w+\s+)?degree\b|\bno\s+degree\b|\bhigh\s+school\b|\bHS\s+diploma\b|\bGED\b|\bassociate'?s?\b|\bin\s+place\s+of\b|\bsubstitut\w*/i;
/** "In lieu of a degree, a minimum of 8 years…": the marker sits in the clause before the number's. */
const SUBSTITUTE_LEAD = /\b(?:in\s+lieu\s+of|without|instead\s+of|in\s+place\s+of)\b[^,;]{0,40},\s*$/i;
const CLAUSE_BREAK = /,|;|\bor\b/gi;

/**
 * Whether the number at [from, to) is offered as a substitute, judged on its own clause: in
 * "BS and 4 years, 6 years with an associate degree, or 8 with a diploma" only 6 and 8 are.
 */
function isSubstitute(s: string, from: number, to: number): boolean {
  let start = 0;
  let end = s.length;
  for (const b of s.matchAll(CLAUSE_BREAK)) {
    if (b.index + b[0].length <= from) start = b.index + b[0].length;
    else if (b.index >= to) {
      end = b.index;
      break;
    }
  }
  return SUBSTITUTE.test(s.slice(start, end)) || SUBSTITUTE_LEAD.test(s.slice(0, start));
}

function normalize(text: string): string {
  return text
    // Descriptions keep some HTML entities; "&rsquo;" would end a sentence at its ";".
    .replace(/&(?:ndash|mdash|minus|#8211|#8212|#x2013|#x2014);/gi, '-')
    .replace(/&(?:rsquo|lsquo|apos|#39|#x27|#8217|#x2019);/gi, "'")
    .replace(/&(?:nbsp|#160|#xa0);/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/[’‘]/g, "'")
    .replace(/[–—−]/g, '-')
    .replace(/\s+/g, ' ')
    // "3 - 5 years": the sentence splitter would cut at " - ".
    .replace(/(\d)\s*-\s*(?=\d)/g, '$1-')
    .replace(WORD_NUMBER, (w) => String(WORDS[w.toLowerCase()]))
    // "5 (5) years", left by "five (5) years".
    .replace(/\b(\d{1,2})\s*\(\s*\d{1,2}\s*\)/g, '$1');
}

function sentences(text: string): string[] {
  return text.split(/(?<=[.!?;•])\s+|\s[-•*]\s/).map((s) => s.trim()).filter(Boolean);
}

interface Found {
  years: number;
  evidence: string;
  substitute: boolean;
}

function scan(text: string): Found[] {
  const found: Found[] = [];
  for (const s of sentences(text)) {
    const aboutEmployer = ABOUT_EMPLOYER.test(s) && !ABOUT_CANDIDATE.test(s);
    for (const m of s.matchAll(YEARS)) {
      const years = Number(m[1]);
      if (years > MAX_YEARS) continue;
      const end = m.index + m[0].length;
      const before = s.slice(Math.max(0, m.index - 130), m.index);
      const after = s.slice(end, end + 110);
      if (AFTER_NOT_EXPERIENCE.test(after) || BEFORE_NOT_EXPERIENCE.test(before)) continue;
      if (!(AFTER_EXPERIENCE.test(after) || AFTER_ACTIVITY.test(after) || AFTER_FIELD.test(after) || BEFORE_EXPERIENCE.test(before))) continue;
      if (aboutEmployer) continue;
      found.push({ years, evidence: evidenceAround(s, m.index), substitute: isSubstitute(s, m.index, end) });
    }
  }
  return found;
}

/** Up to ~160 characters of the sentence, centred on the number. */
function evidenceAround(sentence: string, at: number): string {
  if (sentence.length <= 160) return sentence;
  const from = Math.max(0, at - 60);
  return (from > 0 ? '…' : '') + sentence.slice(from, from + 160).trim() + (from + 160 < sentence.length ? '…' : '');
}

function largest(found: Found[]): Found | undefined {
  return found.reduce<Found | undefined>((best, f) => (!best || f.years > best.years ? f : best), undefined);
}
function smallest(found: Found[]): Found | undefined {
  return found.reduce<Found | undefined>((best, f) => (!best || f.years < best.years ? f : best), undefined);
}

/** The minimum years of experience a job description asks for. */
export function requiredYears(description: string | undefined): YearsRequirement {
  if (!description) return { years: null };

  // Split required from nice-to-have on the original text (headings are told by their
  // capital letter), then read each part.
  let required = '';
  let optional = '';
  let at = 0;
  for (const [start, end] of preferredSpans(description)) {
    if (start < at) continue;
    required += `${description.slice(at, start)} . `;
    optional += `${description.slice(start, end)} . `;
    at = end;
  }
  required += description.slice(at);

  const main = scan(normalize(required));
  const pick =
    largest(main.filter((f) => !f.substitute)) ??
    largest(scan(normalize(optional)).filter((f) => !f.substitute)) ??
    // Only a substitute is stated ("HS diploma and 6 years, or…"): the lowest bar offered.
    smallest(main);
  return pick ? { years: pick.years, evidence: pick.evidence } : { years: null };
}

/** Disjoint buckets every output filters on. The page's chips use the same ids and bounds. */
export const YEARS_BUCKETS = [
  { id: '0-2', label: '0–2 yrs', min: 0, max: 2 },
  { id: '3-5', label: '3–5 yrs', min: 3, max: 5 },
  { id: '6-7', label: '6–7 yrs', min: 6, max: 7 },
  { id: '8-9', label: '8–9 yrs', min: 8, max: 9 },
  { id: '10+', label: '10+ yrs', min: 10, max: Infinity },
] as const;

/** Bucket id for a year count; 'none' when the description states no number. */
export function yearsBucket(years: number | null | undefined): string {
  if (typeof years !== 'number') return 'none';
  return YEARS_BUCKETS.find((b) => years >= b.min && years <= b.max)?.id ?? 'none';
}

/** "8+" for a table cell; "" when not stated. */
export function yearsLabel(years: number | null | undefined): string {
  return typeof years === 'number' ? `${years}+` : '';
}
