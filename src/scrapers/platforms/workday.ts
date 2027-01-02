import axios from 'axios';
import type { JobListing, SearchFilters } from '../../types.js';
import { BaseScraper } from '../base-scraper.js';
import { hostFromUrl } from '../../utils/rate-limiter.js';
import { startOfDaysAgo } from '../../utils/posted-date.js';

interface WorkdayJobPosting {
  title: string;
  externalPath: string;
  locationsText: string;
  postedOn?: string;
  bulletFields?: string[];
}

/** Scrape-local: the detail path for date backfill, stripped before the job is returned. */
type WorkdayListing = JobListing & { detailPath?: string };

interface WorkdaySearchResponse {
  total: number;
  jobPostings: WorkdayJobPosting[];
}

const WORKDAY_GAP_MS = Number(process.env.WORKDAY_GAP_MS ?? 300);
const WORKDAY_429_RETRIES = 3;
let workdayQueue: Promise<unknown> = Promise.resolve();

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function queuedWorkday<T>(fn: () => Promise<T>): Promise<T> {
  const run = workdayQueue.then(fn);
  workdayQueue = run.catch(() => undefined).then(() => sleep(WORKDAY_GAP_MS));
  return run;
}

function retryAfterMs(value: unknown): number {
  const seconds = Number(value);
  return Number.isFinite(seconds) && seconds > 0
    ? Math.min(seconds * 1000, 30_000)
    : 2_000;
}

/**
 * Workday hosts career sites at:
 *   https://{tenant}.wd{N}.myworkdayjobs.com/{site}
 * Each has a JSON search endpoint:
 *   POST https://{tenant}.wd{N}.myworkdayjobs.com/wday/cxs/{tenant}/{site}/jobs
 *
 * Configure via platformIdentifier as: "{tenant}|wd{N}|{site}"
 *   e.g. for Salesforce: "salesforce|wd1|External_Career_Site"
 */
export class WorkdayScraper extends BaseScraper {
  // Cached per-scrape session headers for CSRF-protected tenants
  private sessionHeaders: Record<string, string> = {};

  async fetchJobs(filters: SearchFilters): Promise<JobListing[]> {
    const ident = this.config.platformIdentifier;
    if (!ident) throw new Error(`Workday scraper for ${this.config.name} missing platformIdentifier`);
    const [tenant, wd, site] = ident.split('|');
    if (!tenant || !wd || !site) {
      throw new Error(
        `Workday platformIdentifier must be "tenant|wdN|site" (got "${ident}" for ${this.config.name})`,
      );
    }
    const baseHost = `https://${tenant}.${wd}.myworkdayjobs.com`;
    const apiUrl = `${baseHost}/wday/cxs/${tenant}/${site}/jobs`;
    this.logProgress(`Fetching Workday: ${tenant}/${site}`);

    const all: WorkdayListing[] = [];
    const limit = 20;
    // Cap pages to avoid fetching thousands of jobs when searchText is empty.
    // Workday returns most-recently-posted jobs first, so the first N pages cover recent postings.
    const maxPages = Number(process.env.WORKDAY_MAX_PAGES ?? 3); // 60 jobs max per company (enough for a week window)
    let offset = 0;
    let page = 0;
    while (page < maxPages) {
      const data = await this.rateLimitedFetch(hostFromUrl(apiUrl), () =>
        this.postJobs(apiUrl, baseHost, site, {
          limit,
          offset,
          searchText: filters.jobTitle ?? '',
          appliedFacets: {},
        }),
      );

      // Some tenants emit a posting with no title (Trinity Health does). It is
      // unusable — title drives level detection, résumé scoring and display —
      // and `jobs.title` is NOT NULL, so caching one failed the whole scrape.
      const batch = (data.jobPostings ?? [])
        .filter((p) => typeof p.title === 'string' && p.title.trim() !== '')
        .map((p) => this.mapJob(p, baseHost, tenant, site));
      all.push(...batch);
      offset += limit;
      page++;
      if (!data.jobPostings || data.jobPostings.length < limit || offset >= (data.total ?? 0)) break;
    }
    await this.backfillDates(all, baseHost, tenant, site);
    return all.filter((j) => this.matchesFilters(j, filters));
  }

  /**
   * Some tenants (Zoom, Blackbaud, AdventHealth, Lattice) omit `postedOn` from the list
   * response entirely, so every job would be dropped by the strict window gate. The
   * per-job detail endpoint still carries it, plus an absolute `startDate` (YYYY-MM-DD)
   * that is the posting's start — preferred, since it needs no relative-date parsing.
   * Only undated jobs are fetched, so fully-dated tenants cost nothing extra.
   */
  private async backfillDates(jobs: WorkdayListing[], baseHost: string, tenant: string, site: string): Promise<void> {
    const undated = jobs.filter((j) => !j.postedDate && j.detailPath);
    if (undated.length === 0) return;
    this.logProgress(`Backfilling ${undated.length} undated postings from detail endpoint`);
    const timeout = Number(process.env.SCRAPE_TIMEOUT_MS ?? 30000);
    const host = hostFromUrl(baseHost);
    let next = 0;
    const worker = async (): Promise<void> => {
      while (next < undated.length) {
        const job = undated[next++];
        try {
          const res = await this.rateLimitedFetch(host, () =>
            queuedWorkday(() =>
              axios.get<{ jobPostingInfo?: { startDate?: string; postedOn?: string } }>(
                `${baseHost}/wday/cxs/${tenant}/${site}${job.detailPath}`,
                { timeout, headers: { Accept: 'application/json', ...this.sessionHeaders } },
              ),
            ),
          );
          const info = res.data?.jobPostingInfo;
          job.postedDate =
            (info?.startDate && /^\d{4}-\d{2}-\d{2}/.test(info.startDate) ? info.startDate : undefined) ??
            parseWorkdayDate(info?.postedOn);
        } catch {
          // Leave it undated: the orchestrator's strict gate excludes it, which is the
          // correct outcome for a job whose age cannot be verified.
        }
      }
    };
    await Promise.all(Array.from({ length: Math.min(4, undated.length) }, worker));
    for (const j of jobs) delete j.detailPath;
  }

  private async postJobs(
    apiUrl: string,
    baseHost: string,
    site: string,
    body: object,
  ): Promise<WorkdaySearchResponse> {
    const timeout = Number(process.env.SCRAPE_TIMEOUT_MS ?? 30000);
    const makeHeaders = (): Record<string, string> => ({
      'User-Agent':
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      Accept: 'application/json',
      'Content-Type': 'application/json',
      ...this.sessionHeaders,
    });

    let res = await queuedWorkday(() =>
      axios.post<WorkdaySearchResponse>(apiUrl, body, {
        timeout,
        headers: makeHeaders(),
        validateStatus: () => true,
      }),
    );
    for (let attempt = 0; res.status === 429 && attempt < WORKDAY_429_RETRIES; attempt++) {
      const delay = retryAfterMs(res.headers['retry-after']) * (attempt + 1);
      this.logProgress(`Rate limited by Workday; retrying in ${delay}ms`);
      await sleep(delay);
      res = await queuedWorkday(() =>
        axios.post<WorkdaySearchResponse>(apiUrl, body, {
          timeout,
          headers: makeHeaders(),
          validateStatus: () => true,
        }),
      );
    }

    if (res.status === 200) return res.data;

    // 422/401 = CSRF/session required. Prefetch cookies + CSRF token once, then retry.
    if ((res.status === 422 || res.status === 401) && Object.keys(this.sessionHeaders).length === 0) {
      this.logProgress(`CSRF required for ${this.config.name}, fetching session…`);
      this.sessionHeaders = await this.fetchCSRFHeaders(baseHost, site);
      const retry = await queuedWorkday(() =>
        axios.post<WorkdaySearchResponse>(apiUrl, body, {
          timeout,
          headers: makeHeaders(),
          validateStatus: () => true,
        }),
      );
      if (retry.status === 200) return retry.data;
      throw new Error(
        `Workday HTTP ${retry.status} for ${this.config.name} (after CSRF retry)`,
      );
    }

    throw new Error(`Workday HTTP ${res.status} for ${this.config.name}`);
  }

  // GET the careers page to harvest session cookies + CALYPSO_CSRF_TOKEN.
  private async fetchCSRFHeaders(baseHost: string, site: string): Promise<Record<string, string>> {
    const pageUrl = `${baseHost}/en-US/${site}/jobs`;
    try {
      const res = await axios.get(pageUrl, {
        timeout: 15000,
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
          'Accept-Language': 'en-US,en;q=0.9',
        },
        validateStatus: () => true,
      });

      const cookies: string[] = (res.headers['set-cookie'] as string[] | undefined) ?? [];
      const cookieStr = cookies.map((c) => c.split(';')[0]).join('; ');

      const headers: Record<string, string> = { Referer: pageUrl };
      if (cookieStr) headers['Cookie'] = cookieStr;

      for (const c of cookies) {
        const m = c.match(/CALYPSO_CSRF_TOKEN=([^;]+)/i);
        if (m) {
          headers['X-Calypso-CSRF-Token'] = m[1];
          break;
        }
      }
      return headers;
    } catch {
      return {};
    }
  }

  private mapJob(p: WorkdayJobPosting, baseHost: string, tenant: string, site: string): WorkdayListing {
    const externalPath = p.externalPath ?? '';
    const applyUrl = externalPath ? `${baseHost}/en-US/${site}${externalPath}` : this.config.careerUrl;
    const id = externalPath.split('/').pop() || `${tenant}-${p.title}`;
    return {
      id,
      companyName: this.config.name,
      title: p.title,
      locations: p.locationsText ? [p.locationsText] : [],
      level: this.normalizeJobLevel(p.title),
      applyUrl,
      // SiFive-style tenants put "Posted N Days Ago" in bulletFields instead of postedOn.
      postedDate: parseWorkdayDate(p.postedOn ?? p.bulletFields?.find((b) => /^posted\b/i.test(b))),
      sourceUrl: applyUrl,
      scrapedAt: new Date().toISOString(),
      detailPath: externalPath || undefined,
    };
  }
}

// Converts Workday relative date strings to ISO-8601.
// Examples: "Posted Today", "Posted Yesterday", "Posted 4 Days Ago", "Posted 30+ Days Ago"
//
// Workday only resolves to the calendar day, so each string is anchored to the START of
// that day rather than to `Date.now()`. Two reasons:
//   - Stability. A scrape-relative stamp rejuvenates on cache reads: "Posted Today"
//     saved as `now` still reads as 0h old when the 24h-TTL cache is hit 20h later,
//     letting a job whose true age approaches 48h pass a 24h window.
//   - Determinism. "Posted Yesterday" as `now - 24h` sat exactly on the 24h boundary and
//     was then compared with `>` microseconds later, so it was always dropped by a race
//     rather than by a decision. Midnight-anchored, it is 24-48h old and excluded from a
//     24h window on purpose, while still qualifying for the 3-day and 7-day windows.
export function parseWorkdayDate(raw: string | undefined, now = Date.now()): string | undefined {
  if (!raw) return undefined;
  const s = raw.toLowerCase().replace(/\s+/g, ' ').trim();
  if (s.includes('today')) return startOfDaysAgo(0, now);
  if (s.includes('yesterday')) return startOfDaysAgo(1, now);
  // "posted N days ago" or "N+ days ago"
  const m = s.match(/(\d+)\+?\s+days?\s+ago/);
  if (m) return startOfDaysAgo(parseInt(m[1], 10), now);
  // Fallback: return the raw string so it's visible. If it is not a real date it parses
  // to NaN and the strict window check in the orchestrator excludes the job.
  return raw;
}
