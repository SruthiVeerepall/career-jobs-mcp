import type { Applicant } from '../resume/applicant.js';
import type { ApplyAnswer } from './apply-profile.js';
import { STATE_NAMES, norm } from './common.js';
import { chooseDerived, chooseOption, classifyDerived, classifyQuestion, derivedText, savedAnswer, type StandardAnswers } from './standard-answers.js';

// What to answer to a question known only by its label. Shared by the fillers whose forms
// have no stable field names (Jobvite, BambooHR, Rippling): each reads its own markup and
// asks here what, if anything, goes in a text box or which option of a list to pick.
//
// Nothing is guessed. A label that is not clearly one of the facts below gets no answer and
// the field is left for the candidate (ZIP code, street address, salary, start date, consent,
// "how did you hear about us" are never on a résumé).

export interface FormExtra { linkedin?: string; github?: string; website?: string; phone?: string; city?: string; state?: string; standard?: StandardAnswers }

export interface FormFacts {
  firstName?: string; lastName?: string; fullName?: string; email?: string; phone?: string;
  city?: string; state?: string; stateName?: string; inUS: boolean;
  linkedin?: string; github?: string; website?: string;
  company?: string; title?: string;
  std: StandardAnswers;
  answers: ApplyAnswer[];
}

export function formFacts(a: Applicant, answers: ApplyAnswer[], extra: FormExtra): FormFacts {
  const state = extra.state ?? a.state;
  const stateName = state ? STATE_NAMES[state.toUpperCase()] : undefined;
  return {
    firstName: a.firstName, lastName: a.lastName, fullName: a.fullName, email: a.email,
    phone: extra.phone ?? a.phone, city: extra.city ?? a.city, state, stateName, inUS: !!stateName,
    linkedin: extra.linkedin ?? a.linkedin, github: extra.github ?? a.github, website: extra.website ?? a.website,
    company: a.experience[0]?.company, title: a.experience[0]?.title,
    std: extra.standard ?? {}, answers,
  };
}

/** The candidate's own saved answer (apply-profile.json `answers[]`) for this label, if any. */
export function customAnswer(label: string, f: FormFacts): string | undefined {
  return f.answers.find((x) => label.toLowerCase().includes(x.question.toLowerCase()))?.answer;
}

/** A label that asks for a profile link (not "describe your GitHub contributions"). */
function asksForLink(l: string): boolean {
  return l.length <= 60 || /\b(?:url|link|profile)\b/.test(l);
}

/** Text for a text box with this label, or undefined to leave it empty. */
export function textAnswer(label: string, f: FormFacts): string | undefined {
  const custom = customAnswer(label, f);
  if (custom) return custom;
  const l = label.toLowerCase().replace(/[*✱]/g, '').replace(/\s+/g, ' ').trim();
  if (!l) return undefined;
  if (/preferred|nick ?name|middle|maiden|former|previous name|suffix|prefix|emergency|reference|referr|recruiter|manager|supervisor|school|university/.test(l)) return undefined;
  // Contact fields have short labels; a long question that mentions "email" or "phone" is not one.
  const short = l.length <= 45;
  if (short && /\bfirst name\b|\bgiven name\b/.test(l)) return f.firstName;
  if (short && /\blast name\b|\bfamily name\b|\bsurname\b/.test(l)) return f.lastName;
  if (/^(?:full |your |legal )?(?:full )?name$/.test(l)) return f.fullName;
  if (short && /\be-?mail\b/.test(l)) return f.email;
  if (short && /\b(?:phone|mobile|cell|telephone)\b/.test(l) && !/country code|extension|\bext\b|type/.test(l)) return f.phone;
  if (/linked ?in/.test(l)) return asksForLink(l) ? f.linkedin : undefined;
  if (/github/.test(l)) return asksForLink(l) ? f.github : undefined;
  if (/\b(?:website|portfolio|blog|personal (?:site|url))\b/.test(l)) return asksForLink(l) ? (f.website ?? f.github) : undefined;
  if (/^(?:current |home )?city$|^city\b(?! of birth)/.test(l)) return f.city;
  if (/^(?:current |home )?state$|^state(?: ?\/ ?| or )province$/.test(l)) return f.stateName ?? f.state;
  if (/^country$/.test(l)) return f.inUS ? 'United States' : undefined;
  if (/^(?:current )?(?:company|employer)$/.test(l)) return f.company;
  if (/^(?:current )?(?:job )?title$/.test(l)) return f.title;
  if (classifyQuestion(label) === 'pronouns') return f.std.pronouns;
  return derivedText(classifyDerived(label), f);
}

/** The option matching a free-text answer, exactly or as a prefix. */
export function matchOption(answer: string, options: string[]): string | null {
  const a = norm(answer);
  if (!a) return null;
  const exact = options.filter((o) => norm(o) === a);
  if (exact.length === 1) return exact[0];
  const starts = options.filter((o) => norm(o).startsWith(a));
  return starts.length === 1 ? starts[0] : null;
}

export interface Choice { pick: string | null; /** Set when the candidate has an answer but no option clearly matches it. */ wanted?: string }

/** Which option of a list / radio group answers this label, or `pick: null` to leave it. */
export function choiceAnswer(label: string, options: string[], f: FormFacts): Choice {
  const custom = customAnswer(label, f);
  if (custom) return { pick: matchOption(custom, options), wanted: custom };
  const key = classifyQuestion(label);
  if (key) {
    const saved = savedAnswer(key, f.std);
    return saved ? { pick: chooseOption(key, f.std, options), wanted: String(saved) } : { pick: null };
  }
  const l = label.toLowerCase().replace(/[*✱]/g, '').replace(/\s+/g, ' ').trim();
  if (/^(?:current |home )?state$|^state(?: ?\/ ?| or )province$/.test(l) && f.state) {
    const pick = (f.stateName && matchExact(f.stateName, options)) ?? matchExact(f.state, options);
    return { pick, wanted: f.stateName ?? f.state };
  }
  if (/^country$/.test(l) && f.inUS) {
    return { pick: options.find((o) => /^(?:united states(?: of america)?|usa|us)$/.test(norm(o))) ?? null, wanted: 'United States' };
  }
  const dkey = classifyDerived(label);
  if (dkey === 'locatedInUS' || dkey === 'residenceCountry') return { pick: chooseDerived(dkey, f, options) };
  return { pick: null };
}

function matchExact(value: string, options: string[]): string | null {
  const hits = options.filter((o) => norm(o) === norm(value));
  return hits.length === 1 ? hits[0] : null;
}
