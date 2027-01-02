import type { CandidateProfile, JobListing, ResumeJobMatch, ScrapeResult } from '../types.js';
import { CLEARANCE, isUSJob, stripSeasonalTerms } from '../utils/job-filters.js';
import { parsePostedDate } from '../utils/posted-date.js';
import {
  familyOfTitle,
  levelLabel,
  skillPattern,
  stackSkillsInTitle,
  titleRank,
} from './skill-taxonomy.js';

const DAY_MS = 86_400_000;

import { JOB_BOARDS, bySourceThenScore, companySitesFirst, crossSourceKey, sourceOf } from '../utils/source-priority.js';

/** Re-exported for existing importers; defined in utils/source-priority.ts. */
export { JOB_BOARDS };

export interface TitleScore {
  score: number;
  matchedSkills: string[];
}

/** Sum of the profile's skill weights whose terms appear in the job title. */
export function scoreTitle(rawTitle: string, profile: CandidateProfile): TitleScore {
  const title = stripSeasonalTerms(rawTitle);
  let score = 0;
  const matchedSkills: string[] = [];
  for (const skill of profile.skills) {
    if (skill.terms.some((term) => skillPattern(term).test(title))) {
      score += skill.weight;
      matchedSkills.push(skill.name);
    }
  }
  return { score, matchedSkills };
}

export interface TitleVerdict {
  matched: boolean;
  reason: string;
  score: number;
  matchedSkills: string[];
  family: string;
  level: string;
  levelRank: number;
}

/**
 * Decide whether a job title fits the candidate, and say why.
 *
 * Family is checked before score on purpose: a high skill score inside a family the
 * candidate has never worked in ("Machine Learning Engineer (Java, AWS)") is a false
 * positive, not a strong match.
 */
export function judgeTitle(title: string, profile: CandidateProfile): TitleVerdict {
  const { score, matchedSkills } = scoreTitle(title, profile);
  const family = familyOfTitle(title);
  const levelRank = titleRank(title);
  const base = { score, matchedSkills, family: family ?? 'unclassified', level: levelLabel(levelRank), levelRank };

  // No role is blocked outright: a product, analyst or design job is judged like any other,
  // by whether the résumé claims its family (below).
  if (CLEARANCE.test(title)) {
    return { ...base, matched: false, reason: 'requires security clearance / citizenship' };
  }
  if (family && !profile.families.includes(family)) {
    return { ...base, matched: false, reason: `role family "${family}" is not in the resume` };
  }
  // The backend family spans every language, so without this a Python developer got
  // "Java Developer" and a Java developer got ".NET Developer". A title that names a stack
  // must name one the résumé has ("Java / Python Developer" is fine for either).
  const stacks = stackSkillsInTitle(title);
  if (stacks.length > 0 && !stacks.some((s) => hasSkill(profile, s.name, s.impliedBy))) {
    return { ...base, matched: false, reason: `title asks for ${stacks.map((s) => s.name).join(' / ')}, not in the resume` };
  }
  if (levelRank > profile.maxLevelRank) {
    return { ...base, matched: false, reason: `above the ${profile.maxLevel} ceiling for ${profile.yearsOfExperience ?? '?'} yrs experience` };
  }
  if (levelRank < profile.minLevelRank) {
    return { ...base, matched: false, reason: `below the ${profile.minLevel} floor` };
  }
  // A recognised family already establishes fit — CLAUDE.md rule #6: "Software Engineer"
  // scores 0 on skill keywords yet is a target role.
  if (family) return { ...base, matched: true, reason: `${family} role in band` };
  if (score >= profile.matchThreshold) {
    return { ...base, matched: true, reason: `skill score ${score} ≥ threshold ${profile.matchThreshold}` };
  }
  return { ...base, matched: false, reason: `no known role family and score ${score} < threshold ${profile.matchThreshold}` };
}

/** The résumé has the skill, or one that implies it (C# for .NET). */
function hasSkill(profile: CandidateProfile, name: string, impliedBy: string[] = []): boolean {
  return profile.skills.some((s) => s.name === name || impliedBy.includes(s.name));
}

/** Score as a percentage, where the threshold is by definition a 60% match. */
export function matchPercent(score: number, profile: CandidateProfile, familyMatched: boolean): number {
  const reference = profile.matchThreshold / 0.6;
  const raw = Math.round((score / reference) * 100);
  return Math.min(100, familyMatched ? Math.max(60, raw) : raw);
}

export interface MatchOptions {
  /** Freshness window in days. Postings older than this — or undated — are dropped. */
  windowDays: number;
  /** Cap on returned matches. */
  limit?: number;
}

export interface MatchStats {
  rawJobs: number;
  matched: number;
  droppedByProfile: number;
  droppedByLocation: number;
  droppedByDate: number;
  droppedUndated: number;
  duplicates: number;
  /** Dropped because the description requires a security clearance or US citizenship. */
  droppedByRequirement: number;
  /** Excluded because no readable full description was available to screen. */
  requirementUnverified: number;
  /** Dropped because the description asks for more years than `maxYearsRequired`. */
  droppedByYears: number;
}

export interface MatchOutcome {
  matches: ResumeJobMatch[];
  stats: MatchStats;
  /** The scraped job behind each match — the description screen needs it. */
  sources: Map<ResumeJobMatch, JobListing>;
}

/**
 * Apply the full profile filter chain to scraped results and rank what survives.
 *
 * Order matters for the stats: profile fit is judged before location and date so that
 * "dropped by location" counts only jobs the candidate would otherwise have wanted.
 */
export function matchJobs(
  results: ScrapeResult[],
  profile: CandidateProfile,
  options: MatchOptions,
): MatchOutcome {
  const cutoff = Date.now() - options.windowDays * DAY_MS;
  const stats: MatchStats = {
    rawJobs: 0,
    matched: 0,
    droppedByProfile: 0,
    droppedByLocation: 0,
    droppedByDate: 0,
    // The orchestrator already drops undated postings before we see them; carry its count
    // through so the exclusion is visible rather than silent.
    droppedUndated: results.reduce((n, r) => n + (r.undatedExcluded ?? 0), 0),
    duplicates: 0,
    droppedByRequirement: 0,
    requirementUnverified: 0,
    droppedByYears: 0,
  };

  const matches: ResumeJobMatch[] = [];
  const sources = new Map<ResumeJobMatch, JobListing>();
  const seen = new Set<string>();

  // Company sites first, so an opening found on the employer's own site wins the
  // cross-source dedupe below and its board repost is the one dropped.
  const seenOpening = new Set<string>();
  for (const result of companySitesFirst(results)) {
    if (result.error) continue;
    for (const job of result.jobs) {
      stats.rawJobs++;
      const title = job.title ?? '';

      const verdict = judgeTitle(title, profile);
      if (!verdict.matched) {
        stats.droppedByProfile++;
        continue;
      }

      if (!matchesCountry(job.locations, profile.country)) {
        stats.droppedByLocation++;
        continue;
      }

      // `windowVerified` sources already applied the window against the real posting
      // timestamp; their published date is only day-precise, so re-cutting it here would
      // discard jobs they just certified as fresh.
      const posted = parsePostedDate(job.postedDate);
      if (!job.windowVerified) {
        if (posted === null) {
          stats.droppedUndated++;
          continue;
        }
        if (posted < cutoff) {
          stats.droppedByDate++;
          continue;
        }
      }

      const key = job.applyUrl || `${result.company}::${job.id}::${title}`;
      if (seen.has(key)) {
        stats.duplicates++;
        continue;
      }
      seen.add(key);

      const viaBoard = JOB_BOARDS.has(result.company);
      const employer = viaBoard && job.companyName && job.companyName !== result.company ? job.companyName : result.company;
      const opening = crossSourceKey(employer, title, job.locations);
      if (seenOpening.has(opening)) {
        stats.duplicates++;
        continue;
      }
      seenOpening.add(opening);

      const match: ResumeJobMatch = {
        title,
        company: employer,
        via: viaBoard ? result.company : undefined,
        source: sourceOf(result.company),
        locations: (job.locations ?? []).join(' | ') || 'N/A',
        postedDate: formatPosted(posted, job),
        postedAt: posted === null ? undefined : new Date(posted).toISOString(),
        applyUrl: job.applyUrl ?? '',
        score: verdict.score,
        matchPercent: matchPercent(verdict.score, profile, verdict.family !== 'unclassified'),
        level: verdict.level,
        family: verdict.family,
        matchedSkills: verdict.matchedSkills,
      };
      matches.push(match);
      sources.set(match, job);
    }
  }

  // Company career sites first (the user's priority), boards after; score within each.
  matches.sort((a, b) => bySourceThenScore(a, b) || a.company.localeCompare(b.company));
  stats.matched = matches.length;

  return {
    matches: options.limit ? matches.slice(0, options.limit) : matches,
    stats,
    sources,
  };
}

/**
 * Rendered in UTC on purpose. Date-only sources (LinkedIn) parse to UTC midnight, so
 * formatting in local time shifts them a day earlier and a fresh job looks stale.
 * "(repost)" marks a republished listing — see JobListing.isRepost.
 */
function formatPosted(posted: number | null, job: JobListing): string {
  const label = posted === null
    ? 'within window'
    : new Date(posted).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
  return label + (job.isRepost ? ' (repost)' : '');
}

const COUNTRY_PATTERNS: Record<string, RegExp> = {
  IN: /\b(India|Bengaluru|Bangalore|Hyderabad|Chennai|Pune|Mumbai|Delhi|Noida|Gurgaon)\b/i,
  CA: /\b(Canada|Toronto|Vancouver|Montreal|Ottawa|Calgary|Ontario|Quebec|British Columbia)\b/i,
  UK: /\b(United Kingdom|England|London|Manchester|Birmingham|Scotland|Wales)\b/i,
  DE: /\b(Germany|Berlin|Munich|Hamburg|Frankfurt)\b/i,
  AU: /\b(Australia|Sydney|Melbourne|Brisbane|Perth)\b/i,
};

/**
 * `US` runs the full US-only rule (state codes, non-US exclusion list, Remote handling).
 * Other countries only have a name/city test available, so Remote postings are kept —
 * dropping them would be a guess in the restrictive direction.
 */
export function matchesCountry(locations: string[] | undefined, country: string): boolean {
  if (!country || country === 'ANY') return true;
  if (country === 'US') return isUSJob(locations);
  const pattern = COUNTRY_PATTERNS[country.toUpperCase()];
  if (!pattern) return true;
  if (!locations || locations.length === 0) return true;
  return locations.some((loc) => pattern.test(loc) || /\bremote\b/i.test(loc));
}
