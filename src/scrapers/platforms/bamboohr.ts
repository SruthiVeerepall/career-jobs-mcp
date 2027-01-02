import axios from 'axios';
import type { JobListing, SearchFilters } from '../../types.js';
import { BaseScraper } from '../base-scraper.js';

interface BambooPlace {
  city?: string | null;
  state?: string | null;
  addressCountry?: string | null;
}

interface BambooListItem {
  id?: string | number;
  jobOpeningName?: string;
  departmentLabel?: string | null;
  location?: BambooPlace | null;
  isRemote?: boolean | null;
  locationType?: string | number | null;
}

export interface BambooDetail extends BambooListItem {
  datePosted?: string | null;
  description?: string | null;
}

const DETAIL_CONCURRENCY = 5;

/**
 * BambooHR careers site (`<company>.bamboohr.com/careers`).
 *
 * platformIdentifier: the company's subdomain, e.g. "northwind".
 *
 *   GET https://<company>.bamboohr.com/careers/list          → every open job (JSON)
 *   GET https://<company>.bamboohr.com/careers/<id>/detail   → one job (JSON)
 *
 * The list has no posting date and no country, so each job's detail is read for
 * `datePosted`, `location.addressCountry` and the description. A job whose detail cannot be
 * read keeps no date and is dropped by the strict window, like any undated job.
 * An unknown subdomain answers with BambooHR's marketing page (HTML), which is treated as
 * "not a careers site", not as an empty board.
 */
export class BambooHrScraper extends BaseScraper {
  async fetchJobs(filters: SearchFilters): Promise<JobListing[]> {
    const company = this.config.platformIdentifier;
    if (!company) throw new Error(`BambooHR scraper for ${this.config.name} missing platformIdentifier`);
    const host = `${company}.bamboohr.com`;
    const get = <T>(path: string) =>
      this.rateLimitedFetch(host, async () => {
        const res = await axios.get<T>(`https://${host}${path}`, {
          timeout: Number(process.env.SCRAPE_TIMEOUT_MS ?? 30000),
          headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36', Accept: 'application/json' },
        });
        return res.data;
      });

    this.logProgress(`Fetching BambooHR: ${host}`);
    const list = await get<{ result?: BambooListItem[] } | string>('/careers/list');
    if (typeof list !== 'object' || list === null || !Array.isArray(list.result)) {
      throw new Error(`BambooHR: ${host} is not a careers site`);
    }
    const items = list.result.filter((j) => j.id !== undefined && j.jobOpeningName);

    const details = new Map<string, BambooDetail>();
    for (let i = 0; i < items.length; i += DETAIL_CONCURRENCY) {
      await Promise.all(items.slice(i, i + DETAIL_CONCURRENCY).map(async (item) => {
        try {
          const d = await get<{ result?: { jobOpening?: BambooDetail } }>(`/careers/${item.id}/detail`);
          if (d?.result?.jobOpening) details.set(String(item.id), d.result.jobOpening);
        } catch {
          // Left without a date; the strict window drops it.
        }
      }));
    }

    const scrapedAt = new Date().toISOString();
    return items
      .map((item): JobListing => {
        const detail = details.get(String(item.id));
        return {
          id: String(item.id),
          companyName: this.config.name,
          title: item.jobOpeningName!,
          locations: bambooLocations({ ...item, ...detail }),
          department: item.departmentLabel || undefined,
          level: this.normalizeJobLevel(item.jobOpeningName),
          applyUrl: `https://${host}/careers/${item.id}`,
          postedDate: bambooDate(detail?.datePosted),
          description: detail?.description ? htmlToText(detail.description) || undefined : undefined,
          descriptionComplete: Boolean(detail?.description),
          sourceUrl: this.config.careerUrl,
          scrapedAt,
        };
      })
      .filter((job) => this.matchesFilters(job, filters));
  }
}

/** "City, State, Country"; `locationType` 1 (or `isRemote`) is a remote job. */
export function bambooLocations(j: BambooDetail): string[] {
  const place = [j.location?.city, j.location?.state, j.location?.addressCountry].filter(Boolean).join(', ');
  const remote = j.isRemote === true || String(j.locationType ?? '') === '1';
  if (remote) return [place ? `Remote, ${place}` : 'Remote'];
  return place ? [place] : [];
}

export function bambooDate(raw: string | null | undefined): string | undefined {
  if (!raw) return undefined;
  const d = new Date(raw);
  return Number.isNaN(d.getTime()) ? undefined : d.toISOString();
}

function htmlToText(html: string): string {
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
