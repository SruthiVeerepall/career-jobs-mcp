import type { CandidateProfile, ProfileSkill } from '../types.js';
import { extractSkills } from './build-profile.js';
import {
  NON_ENGINEERING_FAMILIES,
  SKILLS,
  scoringFamilies,
  skillPattern,
  skillWeightFor,
  type RoleFamily,
  type SkillDef,
} from './skill-taxonomy.js';

const DEF_BY_NAME = new Map<string, SkillDef>(SKILLS.map((d) => [d.name, d]));

export type JdMatchStatus = 'scored' | 'no-description' | 'no-known-skills';

export interface JdMatch {
  /**
   * Weighted share (0–100) of the skills the job description names that the résumé also
   * has, each scaled by how strongly the résumé shows it (`skillStrength()`). Null when
   * there is nothing to score — see `status`.
   */
  percent: number | null;
  status: JdMatchStatus;
  /** Skills the description asks for that the résumé has, strongest first. */
  matchedSkills: string[];
  /** Skills the description asks for that the résumé lacks, strongest first. */
  missingSkills: string[];
}

/**
 * Score a job description against the résumé's skills.
 *
 * Both sides go through the same `extractSkills()` taxonomy, so "Spring Boot" in the
 * résumé and "SpringBoot" in the JD are the same skill. The denominator is what the JD
 * asks for, not what the résumé has: a JD that only wants Java is a 100% fit for a Java
 * developer, however many other skills the résumé lists. Tier weights apply, so missing
 * the JD's core language costs more than missing one of its build tools.
 *
 * Repetition is emphasis: a JD that names Java eight times and Terraform once in a
 * "nice to have" line cares more about Java. Each skill's tier weight is multiplied by
 * `emphasis(mentions)` — 1× for one mention, +0.5× per extra mention, capped at 3× so a
 * keyword-stuffed JD cannot let one skill drown out the rest.
 *
 * Optional skills count half: one under a "Preferred Qualifications" / "Nice to Have" /
 * "Bonus Points" heading, or in a sentence such as "Kafka is a plus" (`preferredSpans()`).
 * Missing a nice-to-have then costs half of what missing a requirement does.
 *
 * The résumé side is weighted too: a matched skill earns `skillStrength()` of its weight,
 * not all of it. Python used once in a side project is not the same as Java used across
 * five years of jobs, so a Python-heavy JD must not score 100% for a Java developer who
 * merely lists Python.
 *
 * `employer` (the hiring company's name) drops skills that are just that name.
 *
 * `title` (the job's title) sets what each skill is worth: Terraform is a core skill in a
 * "DevOps Engineer" JD and a tool in a "Java Developer" one, SQL is core for a "Data
 * Analyst" (`skillWeightFor()`). Without a title, or for a plain "Software Engineer", the
 * tier weights apply as they are.
 */
export function matchDescription(
  description: string | undefined,
  profile: CandidateProfile,
  employer?: string,
  title?: string,
): JdMatch {
  if (!description || !description.trim()) {
    return { percent: null, status: 'no-description', matchedSkills: [], missingSkills: [] };
  }
  const have = new Map(profile.skills.map((s) => [s.name, skillStrength(s)]));
  // An implied skill is as strong as the strongest skill implying it: PostgreSQL used at
  // work is SQL used at work. Repeated so chains settle (Next.js → React → JavaScript).
  for (let pass = 0; pass < 3; pass++) {
    for (const def of SKILLS) {
      const implied = Math.max(0, ...(def.impliedBy ?? []).map((name) => have.get(name) ?? 0));
      if (implied > (have.get(def.name) ?? 0)) have.set(def.name, implied);
    }
  }

  const optional = new Map(extractSkills(preferredText(description)).map((s) => [s.name, s.mentions]));
  const role = scoringFamilies(title);
  const weightOf = (s: ProfileSkill) =>
    skillWeightFor(s.name, role) * emphasis(s.mentions) * priority(s.mentions, optional.get(s.name) ?? 0);

  const wanted = extractSkills(description)
    .filter((s) => !namesEmployer(s, employer) && !offRole(s.name, profile, have))
    .sort((a, b) => weightOf(b) - weightOf(a));
  if (wanted.length === 0) {
    return { percent: null, status: 'no-known-skills', matchedSkills: [], missingSkills: [] };
  }
  let total = 0;
  let matched = 0;
  const matchedSkills: string[] = [];
  const missingSkills: string[] = [];
  for (const skill of wanted) {
    const weight = weightOf(skill);
    total += weight;
    const strength = have.get(skill.name) ?? 0;
    if (strength > 0) {
      matched += weight * strength;
      matchedSkills.push(skill.name);
    } else {
      missingSkills.push(skill.name);
    }
  }
  return { percent: Math.round((matched / total) * 100), status: 'scored', matchedSkills, missingSkills };
}

// ---------------------------------------------------------------------------
// required vs. preferred
// ---------------------------------------------------------------------------

const PREFERRED_WEIGHT = 0.5;

/**
 * Share of a skill's weight that counts, from how many of its JD mentions are optional:
 * all of them → 0.5, none → 1, two of four → 0.75. A skill the JD requires in one place and
 * repeats under "nice to have" is still mostly required.
 */
function priority(mentions: number, optionalMentions: number): number {
  if (mentions <= 0) return 1;
  const share = Math.min(optionalMentions, mentions) / mentions;
  return 1 - (1 - PREFERRED_WEIGHT) * share;
}

/**
 * Headings that open an optional section. Matched case-insensitively, then required to
 * start with a capital: descriptions reach us flattened to one line, so capitalisation is
 * what separates the heading "Preferred Qualifications" from the sentence "…meet the
 * minimum and desired qualifications for this position".
 */
const PREFERRED_HEADING =
  /\b(?:(?:preferred|desired|desirable)(?:\s*:|\s+(?:additional\s+|technical\s+|tech\s+)?(?:qualifications?|skills?|experience|requirements?|background|knowledge|competenc(?:y|ies)|attributes|criteria|stack)\b)|nice[- ]to[- ]haves?\b(?!\s*\))|good[- ]to[- ]haves?\b(?!\s*\))|bonus(?:\s+points\b(?!\s+(?:for|if|to|when)\b)|\s+(?:skills|qualifications|experience)\b|\s*:)|extra credit\b|pluses\b)/gi;

/** Any heading that ends the section before it (same capital-first rule). */
const SECTION_HEADING =
  /\b(?:(?:required|minimum|basic|key|core|essential|mandatory|must[- ]have)\s+(?:qualifications?|skills?|requirements?|experience)|must[- ]haves?|requirements|responsibilities|qualifications|what (?:you|we)(?:['’]| )|who (?:you|we) |why |about |benefits|perks|compensation|salary|pay (?:range|transparency)|equal (?:opportunity|employment)|additional information|physical (?:requirements|demands)|work(?:ing)? (?:environment|conditions)|how to apply|location\s*:|we offer|our (?:benefits|commitment|values|culture))/gi;

/** "Required and Preferred Skills" is one mixed list, not an optional section. */
const MIXED_HEADING = /(?:required|minimum|basic|must[- ]have)\s*(?:and|&|\/|or)\s*$/i;

/**
 * Words that make one sentence optional: "Kafka is a plus", "MongoDB preferred",
 * "Docker (nice to have)", "bonus points for Terraform". "Preferred location / method of
 * contact" and a bare "bonus" (pay) are not about skills.
 */
const OPTIONAL_PHRASE =
  /\ban? (?:big |huge |strong |definite |major |real |nice |significant )?(?:plus|bonus|advantage)\b|\bnice[- ]to[- ]haves?\b|\bgood[- ]to[- ]haves?\b|\bbonus points\b|\bpreferred\b(?!\s+(?:locations?|method|means|vendors?|name|pronouns?|language|contact|time|start|working|qualif|skill|experience|requirement))|\b(?:is|are) (?:also )?(?:desired|desirable)\b|\bbut not (?:required|necessary|mandatory)\b/gi;

/** Where a sentence or bullet ends. A period counts only before a space ("Node.js" has none). */
const BOUNDARY = /[.;!?•·\n](?=\s|$)|\s[-–—*]\s/g;
const BACK_WINDOW = 160;
const FORWARD_WINDOW = 120;
/** How far back to reach when flattened bullets left no punctuation to stop at. */
const UNBOUNDED_BACK = 60;

const startsCapital = (s: string) => /^[A-Z]/.test(s);

/**
 * The `[start, end)` ranges of a job description that are optional: whole sections under a
 * "Preferred Qualifications" / "Nice to Have" / "Bonus Points" heading (up to the next
 * heading, or the end), plus single sentences marked optional elsewhere.
 */
export function preferredSpans(text: string): Array<[number, number]> {
  const spans: Array<[number, number]> = [];

  const ends = [...text.matchAll(SECTION_HEADING)].filter((m) => startsCapital(m[0])).map((m) => m.index);
  for (const m of text.matchAll(PREFERRED_HEADING)) {
    if (!startsCapital(m[0]) || MIXED_HEADING.test(text.slice(Math.max(0, m.index - 30), m.index))) continue;
    const from = m.index + m[0].length;
    spans.push([m.index, ends.find((e) => e >= from) ?? text.length]);
  }
  const inSection = (i: number) => spans.some(([a, b]) => i >= a && i < b);

  const sentences: Array<[number, number]> = [];
  for (const m of text.matchAll(OPTIONAL_PHRASE)) {
    if (inSection(m.index)) continue;
    const at = m.index;
    const after = at + m[0].length;

    const windowStart = Math.max(0, at - BACK_WINDOW);
    const before = text.slice(windowStart, at);
    const lastStop = [...before.matchAll(BOUNDARY)].pop();
    let start: number;
    if (lastStop) start = windowStart + lastStop.index + lastStop[0].length;
    else if (windowStart === 0) start = 0;
    else {
      const from = at - UNBOUNDED_BACK;
      const space = text.indexOf(' ', from);
      start = space >= 0 && space < at ? space : from;
    }
    // "NoSQL (MongoDB preferred)": only the parenthesis is optional. "Docker (nice to
    // have)" has nothing else inside it, so the words before it are.
    const clause = text.slice(start, at);
    const open = clause.lastIndexOf('(');
    if (open > clause.lastIndexOf(')') && /\w/.test(clause.slice(open + 1))) start += open;

    const nextStop = text.slice(after, after + FORWARD_WINDOW).search(BOUNDARY);
    sentences.push([start, nextStop >= 0 ? after + nextStop : after]);
  }

  // Merge overlaps: "preferred but not required" holds two phrases that mark one sentence.
  const merged: Array<[number, number]> = [];
  for (const span of [...spans, ...sentences].sort((a, b) => a[0] - b[0])) {
    const last = merged[merged.length - 1];
    if (last && span[0] <= last[1]) last[1] = Math.max(last[1], span[1]);
    else merged.push([span[0], span[1]]);
  }
  return merged;
}

/** The optional parts of a description, kept apart so no skill term spans two of them. */
function preferredText(description: string): string {
  return preferredSpans(description).map(([start, end]) => description.slice(start, end)).join('\n');
}

/**
 * A skill that only identifies a non-engineering role (SEO, Salesforce, requirements
 * gathering, wireframing) and that the résumé neither has nor claims the role of. An
 * engineering JD names these as context ("write user stories", "integrate with
 * Salesforce"), and counting them cost a developer 3 points on average across 2,891 cached
 * JDs. For an analyst, PM or designer résumé, which claims those families, they count.
 */
function offRole(name: string, profile: CandidateProfile, have: Map<string, number>): boolean {
  const families = DEF_BY_NAME.get(name)?.families ?? [];
  if (families.length === 0 || (have.get(name) ?? 0) > 0) return false;
  return families.every((f) => NON_ENGINEERING_FAMILIES.has(f) && !profile.families.includes(f as RoleFamily));
}

/**
 * A skill that is the employer's own name is not a requirement: Snowflake's, Databricks'
 * or Zendesk's JDs name the company throughout, and counting it would mark every candidate
 * who never used that product as missing a core skill.
 */
function namesEmployer(skill: Pick<ProfileSkill, 'terms'>, employer: string | undefined): boolean {
  if (!employer) return false;
  return skill.terms.some((term) => skillPattern(term).test(employer));
}

/**
 * How much of a matched skill's weight the résumé earns (0–1), from where and how often
 * the résumé mentions it:
 *
 * - used in the work-experience section 3+ times → 1.0, twice → 0.9, once → 0.8;
 * - only under Skills, Projects or Education → 0.5 (listed, not shown on the job);
 * - no experience header to tell them apart → judged by total mentions with the
 *   work-experience scale (1.0 / 0.9 / 0.8), never penalised as "listed only".
 */
export function skillStrength(skill: Pick<ProfileSkill, 'mentions' | 'workMentions'>): number {
  if (skill.workMentions === undefined) return workScale(skill.mentions);
  if (skill.workMentions === 0) return skill.mentions > 0 ? LISTED_ONLY : 0;
  return workScale(skill.workMentions);
}
const LISTED_ONLY = 0.5;
function workScale(mentions: number): number {
  if (mentions <= 0) return 0;
  return mentions >= 3 ? 1 : mentions === 2 ? 0.9 : 0.8;
}

/** Multiplier for how often the JD names a skill: 1 → 1×, 2 → 1.5×, 3 → 2×, ≥5 → 3×. */
export function emphasis(mentions: number | undefined): number {
  const m = Math.max(1, mentions ?? 1);
  return Math.min(MAX_EMPHASIS, 1 + 0.5 * (m - 1));
}
const MAX_EMPHASIS = 3;

type JdRanked = { jdMatchPercent?: number | null; jdMatchedSkills?: string[] };

/**
 * Descending by JD match; postings that could not be scored sort last. Equal percentages
 * break on how many skills matched: a JD naming one skill the résumé has is 100% on thin
 * evidence and belongs below a 100% JD that names twelve.
 */
export function byJdMatch(a: JdRanked, b: JdRanked): number {
  return (
    (b.jdMatchPercent ?? -1) - (a.jdMatchPercent ?? -1) ||
    (b.jdMatchedSkills?.length ?? 0) - (a.jdMatchedSkills?.length ?? 0)
  );
}
