import type { CandidateProfile, ResumeJobMatch, SearchFilters } from '../types.js';
import { companyRegistry } from '../scrapers/company-registry.js';
import { scrapeMany } from '../scrapers/orchestrator.js';
import { buildProfile, type BuildProfileOptions } from './build-profile.js';
import { extractResumeText, type ResumeInput } from './extract-text.js';
import { JOB_BOARDS, matchJobs, type MatchStats } from './match-jobs.js';
import { byJdMatch, matchDescription } from './jd-match.js';
import { screenRequirements } from '../utils/requirement-screen.js';
import { requiredYears } from '../utils/experience-requirement.js';

/** Default freshness window, per CLAUDE.md rule #1. */
export const DEFAULT_WINDOW_DAYS = 3;

export interface ResumeSearchOptions extends ResumeInput, BuildProfileOptions {
  /** Freshness window in days. 1 = last 24h, 7 = last week. Default 3. */
  postedWithinDays?: number;
  /** Restrict to these companies/slugs. Defaults to every scrapable registry entry. */
  companies?: string[];
  remoteOnly?: boolean;
  /** Max matches returned. */
  limit?: number;
  /** Drop jobs whose description asks for more years of experience than this. Jobs that
   *  state no number (or whose description could not be read) are kept. Default: no limit. */
  maxYearsRequired?: number;
  concurrency?: number;
  /** Skip the cache and re-scrape everything. */
  forceRefresh?: boolean;
  onProgress?: (done: number, total: number) => void;
  /** Progress of the job-description fetch that follows the scrape — slow on LinkedIn. */
  onDescriptionProgress?: (done: number, total: number) => void;
}

export interface ResumeSearchResult {
  profile: CandidateProfile;
  matches: ResumeJobMatch[];
  stats: MatchStats;
  meta: {
    resumeSource: string;
    resumeFormat: string;
    windowDays: number;
    companiesSearched: number;
    elapsedSeconds: number;
    failedCompanies: Array<{ company: string; error: string }>;
    /** Boards that failed. Called out separately — they supply most of the results, so a
     *  rate-limited board looks identical to "nothing matched" unless it is named. */
    failedBoards: Array<{ company: string; error: string }>;
    /** Jobs dropped by the description screen, with the sentence that triggered each drop,
     *  so a false positive can be spotted instead of silently costing a real match. */
    requirementExcluded: Array<{ title: string; company: string; applyUrl: string; kind?: string; evidence?: string }>;
  };
}

/** Every registered source participates in a whole-registry resume search. */
export function defaultCompanySlugs(): string[] {
  return companyRegistry.list().map((c) => c.slug);
}

/** The narrowest server-side window that still contains the requested day count. */
function apiWindow(days: number): SearchFilters['postedSince'] {
  if (days <= 1) return 'today';
  if (days <= 7) return 'week';
  return 'month';
}

/**
 * Read a resume, derive a candidate profile from it, sweep every career site, and return
 * the postings that fit — ranked, deduped, and inside the freshness window.
 */
export async function searchJobsForResume(options: ResumeSearchOptions): Promise<ResumeSearchResult> {
  const { text, source, format } = await extractResumeText(options);
  const profile = buildProfile(text, options);

  const windowDays = options.postedWithinDays ?? DEFAULT_WINDOW_DAYS;
  const companies = options.companies?.length ? options.companies : defaultCompanySlugs();

  const start = Date.now();
  const results = await scrapeMany(
    companies,
    {
      postedSince: apiWindow(windowDays),
      remoteOnly: options.remoteOnly,
      // The resume drives what the keyword-based boards actually search for.
      searchTerms: profile.searchTerms,
    },
    {
      concurrency: options.concurrency,
      forceRefresh: options.forceRefresh,
      onProgress: options.onProgress,
    },
  );
  const elapsedSeconds = Number(((Date.now() - start) / 1000).toFixed(1));

  // Every title-matched posting must be screened and JD-scored before a limit is applied.
  // Otherwise a lower title-ranked job with the best full-description match is never seen.
  const { matches: candidates, stats, sources } = matchJobs(results, profile, { windowDays });

  // CLAUDE.md rule #4. The title check inside matchJobs only catches titles like
  // "Engineer (TS/SCI)"; the requirement is almost always stated in the description.
  const screened = await screenRequirements(candidates, (m) => sources.get(m)!, {
    onProgress: options.onDescriptionProgress,
    accept:
      options.maxYearsRequired === undefined
        ? undefined
        : (_m, description) => (requiredYears(description).years ?? 0) <= options.maxYearsRequired!,
  });
  const scored = screened.kept;
  for (const m of scored) {
    const jd = matchDescription(screened.descriptions.get(m), profile, m.company, m.title);
    m.jdMatchPercent = jd.percent;
    m.jdMatchStatus = jd.status;
    m.jdMatchedSkills = jd.matchedSkills;
    m.jdMissingSkills = jd.missingSkills;
    const asked = requiredYears(screened.descriptions.get(m));
    m.yearsRequired = asked.years;
    m.yearsEvidence = asked.evidence;
  }
  const ranked = rankByResumeMatch(scored);
  const matches = options.limit === undefined ? ranked : ranked.slice(0, options.limit);
  stats.droppedByYears = screened.rejected.length;
  stats.droppedByRequirement = screened.blocked.length;
  stats.requirementUnverified = screened.unverified;
  stats.matched = matches.length;

  const failures = results
    .filter((r) => r.error)
    .map((r) => ({ company: r.company, error: r.error as string }));

  return {
    profile,
    matches,
    stats,
    meta: {
      resumeSource: source,
      resumeFormat: format,
      windowDays,
      companiesSearched: companies.length,
      elapsedSeconds,
      failedCompanies: failures,
      failedBoards: failures.filter((f) => JOB_BOARDS.has(f.company)),
      requirementExcluded: screened.blocked.map(({ item, verdict }) => ({
        title: item.title,
        company: item.company,
        applyUrl: item.applyUrl,
        kind: verdict.kind,
        evidence: verdict.evidence,
      })),
    },
  };
}

/** Company sources stay ahead of boards; JD fit decides order within each source group. */
export function rankByResumeMatch(matches: ResumeJobMatch[]): ResumeJobMatch[] {
  return [...matches].sort(
    (a, b) =>
      Number(a.source === 'job-board') - Number(b.source === 'job-board') ||
      byJdMatch(a, b) ||
      b.score - a.score ||
      a.company.localeCompare(b.company),
  );
}

/** Read a resume and return only the derived profile, without running any search. */
export async function profileFromResume(
  options: ResumeInput & BuildProfileOptions,
): Promise<{ profile: CandidateProfile; source: string; format: string }> {
  const { text, source, format } = await extractResumeText(options);
  return { profile: buildProfile(text, options), source, format };
}
