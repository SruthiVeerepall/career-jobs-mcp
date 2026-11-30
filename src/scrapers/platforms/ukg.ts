import axios from 'axios';
import type { JobListing, SearchFilters } from '../../types.js';
import { BaseScraper } from '../base-scraper.js';

interface UkgLocation {
  LocalizedDescription?: string | null;
  Address?: {
    City?: string | null;
    State?: { Code?: string | null; Name?: string | null } | null;
    Country?: { Code?: string | null; Name?: string | null } | null;
  } | null;
}

export interface UkgOpportunity {
  Id?: string;
  Title?: string;
  JobCategoryName?: string | null;
  Locations?: UkgLocation[] | null;
  PostedDate?: string | null;
  BriefDescription?: string | null;
  JobLocationType?: number | string | null;
}

interface UkgSearchResponse {
  opportunities?: UkgOpportunity[];
  totalCount?: number;
}

const PAGE_SIZE = 50;
const MAX_JOBS = 2000;

/**
 * UKG Pro Recruiting (formerly UltiPro) job board.
 *
 * platformIdentifier: "{host}|{tenant}|{board id}", e.g.
 * "recruiting2.ultipro.com|NOR1000NWIND|1efcf859-1b48-4a31-b014-ef62bdcab988". All three
 * parts are in the board's URL: https://{host}/{tenant}/JobBoard/{board id}/.
 *
 * The board page calls one JSON endpoint, which answers a plain HTTP client:
 *   POST https://{host}/{tenant}/JobBoard/{board id}/JobBoardView/LoadSearchResults
 * with `Top` / `Skip` paging, newest first. Each opportunity carries `PostedDate` (an
 * absolute timestamp) and structured addresses. The list has only a one-paragraph
 * `BriefDescription`, so the full description is left to the description fetch.
 */
export class UkgScraper extends BaseScraper {
  async fetchJobs(filters: SearchFilters): Promise<JobListing[]> {
    const [host, tenant, board] = (this.config.platformIdentifier ?? '').split('|');
    if (!host || !tenant || !board) {
      throw new Error(`UKG scraper for ${this.config.name} needs platformIdentifier "host|tenant|board id"`);
    }
    const base = `https://${host}/${tenant}/JobBoard/${board}`;
    this.logProgress(`Fetching UKG: ${base}`);

    const all: JobListing[] = [];
    const seen = new Set<string>();
    const scrapedAt = new Date().toISOString();
    for (let skip = 0; skip < MAX_JOBS; skip += PAGE_SIZE) {
      const body = {
        opportunitySearch: {
          Top: PAGE_SIZE,
          Skip: skip,
          QueryString: filters.jobTitle ?? '',
          OrderBy: [{ Value: 'postedDateDesc', PropertyName: 'PostedDate', Ascending: false }],
          Filters: [],
        },
        matchCriteria: { PreferredJobs: [], Educations: [], LicenseAndCertifications: [], Skills: [], hasNoLicenses: false, SkippedSkills: [] },
      };
      const data = await this.rateLimitedFetch(host, async () => {
        const res = await axios.post<UkgSearchResponse>(`${base}/JobBoardView/LoadSearchResults`, body, {
          timeout: Number(process.env.SCRAPE_TIMEOUT_MS ?? 30000),
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
            'Content-Type': 'application/json; charset=utf-8',
            'X-Requested-With': 'XMLHttpRequest',
            Accept: 'application/json',
          },
        });
        return res.data;
      });

      const page = data.opportunities ?? [];
      let added = 0;
      for (const o of page) {
        if (!o.Id || !o.Title || seen.has(o.Id)) continue;
        seen.add(o.Id);
        added++;
        all.push({
          id: o.Id,
          companyName: this.config.name,
          title: o.Title,
          locations: ukgLocations(o),
          department: o.JobCategoryName || undefined,
          level: this.normalizeJobLevel(o.Title),
          applyUrl: `${base}/OpportunityDetail?opportunityId=${o.Id}`,
          postedDate: ukgDate(o.PostedDate),
          sourceUrl: this.config.careerUrl,
          scrapedAt,
        });
      }
      if (page.length < PAGE_SIZE || added === 0) break;
    }
    return all.filter((job) => this.matchesFilters(job, filters));
  }
}

/** "City, ST, Country" per address; a location with no address falls back to its label. */
export function ukgLocations(o: UkgOpportunity): string[] {
  const out: string[] = [];
  for (const loc of o.Locations ?? []) {
    const a = loc.Address;
    const place = [a?.City, a?.State?.Code ?? a?.State?.Name, a?.Country?.Name ?? a?.Country?.Code].filter(Boolean).join(', ');
    const label = place || (loc.LocalizedDescription ?? '').trim();
    if (label && !out.includes(label)) out.push(label);
  }
  return out;
}

export function ukgDate(raw: string | null | undefined): string | undefined {
  if (!raw) return undefined;
  const d = new Date(raw);
  return Number.isNaN(d.getTime()) ? undefined : d.toISOString();
}
