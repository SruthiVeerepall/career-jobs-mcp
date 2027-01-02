import axios from 'axios';
import type { JobListing, SearchFilters } from '../../types.js';
import { BaseScraper } from '../base-scraper.js';

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';

export interface JobviteJob {
  id: string;
  title: string;
  location?: string;
  category?: string;
  postedDate?: string;
  description?: string;
}

/**
 * Jobvite careers site (`jobs.jobvite.com/<company>`).
 *
 * platformIdentifier: the company's slug in that URL, e.g. "northwind".
 *
 * The public job list and job pages show **no posting date**, so they cannot be used on
 * their own (undated jobs are dropped). Every Jobvite company also has an XML feed with a
 * `<date>` per job, addressed by an internal company id rather than the slug:
 *   1. GET https://jobs.jobvite.com/<slug>/jobs      → `companyEId: '<id>'` in the page
 *   2. GET https://app.jobvite.com/CompanyJobs/Xml.aspx?c=<id>   → every open job
 * The feed carries title, location, category, date (MM/DD/YYYY) and the description. Its
 * own links point at app.jobvite.com, so the apply URL is rebuilt as the careers-site job
 * page, `jobs.jobvite.com/<slug>/job/<job id>`.
 */
export class JobviteScraper extends BaseScraper {
  async fetchJobs(filters: SearchFilters): Promise<JobListing[]> {
    const slug = this.config.platformIdentifier;
    if (!slug) throw new Error(`Jobvite scraper for ${this.config.name} missing platformIdentifier`);
    const timeout = Number(process.env.SCRAPE_TIMEOUT_MS ?? 30000);
    const get = (url: string) =>
      axios.get<string>(url, { timeout: timeout * 2, responseType: 'text', headers: { 'User-Agent': UA }, maxContentLength: 60_000_000 });

    this.logProgress(`Fetching Jobvite: ${slug}`);
    const page = await this.rateLimitedFetch('jobs.jobvite.com', () => get(`https://jobs.jobvite.com/${encodeURIComponent(slug)}/jobs`));
    const companyId = jobviteCompanyId(String(page.data));
    if (!companyId) throw new Error(`Jobvite: no company id on jobs.jobvite.com/${slug}/jobs (not a Jobvite careers site?)`);

    const feed = await queuedFeed(() => get(`https://app.jobvite.com/CompanyJobs/Xml.aspx?c=${companyId}`));
    const scrapedAt = new Date().toISOString();
    return parseJobviteFeed(String(feed.data))
      .map((j): JobListing => ({
        id: j.id,
        companyName: this.config.name,
        title: j.title,
        locations: j.location ? [j.location] : [],
        department: j.category,
        level: this.normalizeJobLevel(j.title),
        applyUrl: `https://jobs.jobvite.com/${slug}/job/${j.id}`,
        postedDate: j.postedDate,
        description: j.description,
        descriptionComplete: Boolean(j.description),
        sourceUrl: this.config.careerUrl,
        scrapedAt,
      }))
      .filter((job) => this.matchesFilters(job, filters));
  }
}

/**
 * The feed host allows about one request every 11 seconds **across all companies** and
 * answers anything faster with `429` + `Retry-After: 11`. Seven boards read back to back all
 * failed; the same boards 20 seconds apart all succeeded. So feed requests from every
 * Jobvite scraper go through one queue, spaced `FEED_GAP_MS` apart, and a 429 waits out its
 * `Retry-After` and tries again. (The orchestrator gives Jobvite a longer time budget for
 * the wait: `QUEUED_PLATFORMS`.)
 */
const FEED_GAP_MS = Number(process.env.JOBVITE_FEED_GAP_MS ?? 12_000);
const FEED_ATTEMPTS = 4;
let feedQueue: Promise<unknown> = Promise.resolve();
let nextFeedAt = 0;
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function queuedFeed<T>(request: () => Promise<T>): Promise<T> {
  const run = feedQueue.then(async () => {
    for (let attempt = 1; ; attempt++) {
      await sleep(Math.max(0, nextFeedAt - Date.now()));
      try {
        const result = await request();
        nextFeedAt = Date.now() + FEED_GAP_MS;
        return result;
      } catch (err) {
        const res = (err as { response?: { status?: number; headers?: Record<string, string> } }).response;
        if (res?.status !== 429 || attempt >= FEED_ATTEMPTS) {
          nextFeedAt = Date.now() + FEED_GAP_MS;
          throw err;
        }
        const retryAfter = Number(res.headers?.['retry-after']);
        nextFeedAt = Date.now() + (Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter * 1000 + 1000 : FEED_GAP_MS);
      }
    }
  });
  // A failed request must not break the queue for the companies behind it.
  feedQueue = run.catch(() => undefined);
  return run;
}

/** The internal company id a Jobvite careers page embeds (`companyEId: 'qAb1Cdef'`). */
export function jobviteCompanyId(html: string): string | undefined {
  return html.match(/companyEId\s*:\s*['"]([A-Za-z0-9]+)['"]/)?.[1];
}

/** Jobs in a `CompanyJobs/Xml.aspx` feed. */
export function parseJobviteFeed(xml: string): JobviteJob[] {
  const jobs: JobviteJob[] = [];
  for (const m of xml.matchAll(/<job>([\s\S]*?)<\/job>/g)) {
    const field = (name: string) => {
      const raw = m[1].match(new RegExp(`<${name}>([\\s\\S]*?)</${name}>`))?.[1];
      return raw === undefined ? undefined : decode(raw.replace(/^<!\[CDATA\[([\s\S]*)\]\]>$/, '$1')).trim();
    };
    const id = field('id');
    const title = field('title');
    if (!id || !title) continue;
    const description = field('description');
    jobs.push({
      id,
      title,
      location: field('location') || undefined,
      category: field('category') || undefined,
      postedDate: jobviteDate(field('date')),
      description: description ? htmlToText(description) || undefined : undefined,
    });
  }
  return jobs;
}

/** "11/19/2026" (month first) → ISO at UTC midnight; anything else is no date. */
export function jobviteDate(raw: string | undefined): string | undefined {
  const m = raw?.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (!m) return undefined;
  const d = new Date(Date.UTC(Number(m[3]), Number(m[1]) - 1, Number(m[2])));
  return Number.isNaN(d.getTime()) || d.getUTCMonth() !== Number(m[1]) - 1 ? undefined : d.toISOString();
}

function decode(s: string): string {
  return s
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;|&apos;/g, "'")
    .replace(/&nbsp;|&#160;/g, ' ')
    .replace(/&amp;/g, '&');
}

function htmlToText(html: string): string {
  return decode(html.replace(/<\/(p|div|li|h\d|tr|br)\s*>|<br\s*\/?>/gi, '. ').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').replace(/\.(?:\s*\.)+/g, '.').trim();
}
