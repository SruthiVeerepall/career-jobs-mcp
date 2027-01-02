import axios from 'axios';
import type { JobListing, SearchFilters } from '../../types.js';
import { BaseScraper } from '../base-scraper.js';

interface WorkableJob {
  title?: string;
  shortcode?: string;
  department?: string;
  telecommuting?: boolean;
  published_on?: string;
  created_at?: string;
  country?: string;
  city?: string;
  state?: string;
  description?: string;
  locations?: Array<{ country?: string; city?: string; region?: string }>;
}

interface WorkableWidget {
  name?: string;
  jobs?: WorkableJob[];
}

/**
 * One company's Workable careers page (`apply.workable.com/<account>`).
 *
 * platformIdentifier: the account slug, e.g. "huggingface".
 *
 * Not the `workable-jobs` scraper: that one searches Workable's cross-company job board by
 * keyword. This reads a single employer's whole board in one call to the public widget API,
 *   GET https://apply.workable.com/api/v1/widget/accounts/<account>?details=true
 * which returns every open job with `published_on` (the posting date), its locations and
 * its description.
 *
 * The apply URL is `apply.workable.com/<account>/j/<shortcode>`, the form Auto Apply fills
 * (`workableFormUrl()`); the widget's own `url` omits the account.
 */
export class WorkableScraper extends BaseScraper {
  async fetchJobs(filters: SearchFilters): Promise<JobListing[]> {
    const account = this.config.platformIdentifier;
    if (!account) throw new Error(`Workable scraper for ${this.config.name} missing platformIdentifier`);

    const url = `https://apply.workable.com/api/v1/widget/accounts/${encodeURIComponent(account)}?details=true`;
    this.logProgress(`Fetching Workable: ${account}`);
    const data = await this.rateLimitedFetch('apply.workable.com', async () => {
      const res = await axios.get<WorkableWidget>(url, {
        timeout: Number(process.env.SCRAPE_TIMEOUT_MS ?? 30000),
        headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36', Accept: 'application/json' },
      });
      return res.data;
    });

    const scrapedAt = new Date().toISOString();
    return (data.jobs ?? [])
      .filter((j) => j.title && j.shortcode)
      .map((j): JobListing => ({
        id: j.shortcode!,
        companyName: this.config.name,
        title: j.title!,
        locations: workableLocations(j),
        department: j.department || undefined,
        level: this.normalizeJobLevel(j.title),
        applyUrl: `https://apply.workable.com/${account}/j/${j.shortcode}`,
        postedDate: workableDate(j.published_on ?? j.created_at),
        description: j.description ? stripHtml(j.description) || undefined : undefined,
        descriptionComplete: Boolean(j.description),
        sourceUrl: this.config.careerUrl,
        scrapedAt,
      }))
      .filter((job) => this.matchesFilters(job, filters));
  }
}

/** Every location the job lists, "City, State, Country"; "Remote" is added for telecommuting jobs. */
export function workableLocations(j: WorkableJob): string[] {
  const places = (j.locations?.length ? j.locations.map((l) => [l.city, l.region, l.country]) : [[j.city, j.state, j.country]])
    .map((parts) => parts.filter(Boolean).join(', '))
    .filter(Boolean);
  const out = [...new Set(places)];
  // "Remote, United States" keeps the country the US filter needs.
  if (j.telecommuting) return out.length ? out.map((p) => `Remote, ${p}`) : ['Remote'];
  return out;
}

/** "2026-11-20" → ISO; anything unparseable is no date. */
export function workableDate(raw: string | undefined): string | undefined {
  if (!raw) return undefined;
  const d = new Date(raw);
  return Number.isNaN(d.getTime()) ? undefined : d.toISOString();
}

function stripHtml(html: string): string {
  return html
    .replace(/<\/(p|div|li|h\d|tr|br)\s*>|<br\s*\/?>/gi, '. ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;|&apos;/g, "'")
    .replace(/\s+/g, ' ')
    // A closing tag after a sentence would otherwise leave "services.. Next".
    .replace(/\.(?:\s*\.)+/g, '.')
    .trim();
}
