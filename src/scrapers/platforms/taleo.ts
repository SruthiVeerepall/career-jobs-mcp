import axios from 'axios';
import type { JobListing, SearchFilters } from '../../types.js';
import { BaseScraper } from '../base-scraper.js';

export interface TaleoRequisition {
  jobId?: string;
  contestNo?: string;
  column?: string[];
  linkedColumn?: number;
  locationsColumns?: number[];
}

interface TaleoSearchResponse {
  requisitionList?: TaleoRequisition[] | null;
  pagingData?: { currentPageNo?: number; pageSize?: number; totalCount?: number } | null;
  careerSectionUnAvailable?: boolean;
}

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';

const filters = (ids: string[]) => ids.map((id) => ({ id, selectedValues: [] }));

/**
 * Oracle Taleo Enterprise career section (`<tenant>.taleo.net/careersection/<section>/`).
 *
 * platformIdentifier: "{host}|{section}", e.g. "northwind.taleo.net|ex".
 *
 *   1. GET  https://{host}/careersection/{section}/jobsearch.ftl?lang=en
 *        → the section's `portal` number, embedded in the page
 *   2. POST https://{host}/careersection/rest/jobboard/searchjobs?lang=en&portal={portal}
 *        → 25 jobs a page, newest first
 *
 * Each job is a row of display columns the employer configured, so nothing is at a fixed
 * index: the title is `column[linkedColumn]`, locations are the `locationsColumns` (each a
 * JSON array in a string), and the posting date is whichever column reads as a date
 * ("Nov 28, 2026"). A section that shows no date column yields undated jobs, which the
 * strict window drops; do not register such a section.
 *
 * Only career sections with the REST job board work. Older ones answer
 * `careerSectionUnAvailable: true` (their list is a session-bound form post) and are
 * reported as an error, not as an empty board. Taleo Business Edition (`*.tbe.taleo.net`)
 * is a different product.
 *
 * Capped at TALEO_MAX_PAGES pages (default 20 = the 500 newest jobs).
 */
export class TaleoScraper extends BaseScraper {
  async fetchJobs(searchFilters: SearchFilters): Promise<JobListing[]> {
    const [host, section] = (this.config.platformIdentifier ?? '').split('|');
    if (!host || !section) throw new Error(`Taleo scraper for ${this.config.name} needs platformIdentifier "host|section"`);
    const timeout = Number(process.env.SCRAPE_TIMEOUT_MS ?? 30000);
    const base = `https://${host}/careersection`;

    this.logProgress(`Fetching Taleo: ${base}/${section}`);
    const page = await this.rateLimitedFetch(host, () =>
      axios.get<string>(`${base}/${section}/jobsearch.ftl?lang=en`, { timeout, responseType: 'text', headers: { 'User-Agent': UA } }),
    );
    const portal = taleoPortal(String(page.data));
    if (!portal) throw new Error(`Taleo: no portal number on ${host}/careersection/${section} (not a REST job board)`);

    const maxPages = Number(process.env.TALEO_MAX_PAGES ?? 20);
    const all: JobListing[] = [];
    const seen = new Set<string>();
    const scrapedAt = new Date().toISOString();
    for (let pageNo = 1; pageNo <= maxPages; pageNo++) {
      const body = {
        multilineEnabled: false,
        // 3 = posting date; newest first.
        sortingSelection: { sortBySelectionParam: '3', ascendingSortingOrder: 'false' },
        fieldData: { fields: { KEYWORD: searchFilters.jobTitle ?? '', LOCATION: '' }, valid: true },
        filterSelectionParam: { searchFilterSelections: filters(['POSTING_DATE', 'LOCATION', 'JOB_FIELD']) },
        advancedSearchFiltersSelectionParam: {
          searchFilterSelections: filters(['ORGANIZATION', 'LOCATION', 'JOB_FIELD', 'JOB_NUMBER', 'URGENT_JOB', 'EMPLOYEE_STATUS', 'JOB_SHIFT']),
        },
        pageNo,
      };
      const data = await this.rateLimitedFetch(host, async () => {
        const res = await axios.post<TaleoSearchResponse>(`${base}/rest/jobboard/searchjobs?lang=en&portal=${portal}`, body, {
          timeout,
          headers: { 'User-Agent': UA, 'Content-Type': 'application/json', Accept: 'application/json', tz: 'GMT-05:00', 'X-Requested-With': 'XMLHttpRequest' },
        });
        return res.data;
      });
      if (data.careerSectionUnAvailable) throw new Error(`Taleo: career section ${host}/${section} has no REST job board`);

      const rows = data.requisitionList ?? [];
      let added = 0;
      for (const r of rows) {
        const job = parseTaleoRow(r);
        if (!job || seen.has(job.id)) continue;
        seen.add(job.id);
        added++;
        all.push({
          id: job.id,
          companyName: this.config.name,
          title: job.title,
          locations: job.locations,
          level: this.normalizeJobLevel(job.title),
          applyUrl: `${base}/${section}/jobdetail.ftl?job=${encodeURIComponent(job.contestNo ?? job.id)}`,
          postedDate: job.postedDate,
          sourceUrl: this.config.careerUrl,
          scrapedAt,
        });
      }
      const total = data.pagingData?.totalCount ?? 0;
      if (rows.length === 0 || added === 0 || all.length >= total) break;
    }
    return all.filter((job) => this.matchesFilters(job, searchFilters));
  }
}

/** The section's portal number, embedded in its search page as `portal=101430233`. */
export function taleoPortal(html: string): string | undefined {
  return html.match(/portal["']?\s*[:=]\s*["']?(\d{6,})/)?.[1];
}

const MONTHS = 'jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec';
const DATE_CELL = new RegExp(`^(?:(?:${MONTHS})[a-z]*\\.? \\d{1,2}, \\d{4}|\\d{1,2}[-/ ](?:${MONTHS})[a-z]*[-/ ]\\d{4}|\\d{4}-\\d{2}-\\d{2}|\\d{1,2}/\\d{1,2}/\\d{4})$`, 'i');

/** One job from a `searchjobs` row; null when it has no id or title. */
export function parseTaleoRow(r: TaleoRequisition): { id: string; contestNo?: string; title: string; locations: string[]; postedDate?: string } | null {
  const cells = r.column ?? [];
  const id = r.jobId ?? r.contestNo;
  const title = (cells[r.linkedColumn ?? 0] ?? '').trim();
  if (!id || !title) return null;

  const locations: string[] = [];
  for (const i of r.locationsColumns ?? []) {
    const cell = cells[i] ?? '';
    let places: unknown;
    try { places = JSON.parse(cell); } catch { places = [cell]; }
    for (const p of Array.isArray(places) ? places : [places]) {
      const place = taleoPlace(String(p ?? ''));
      // "Multiple Locations" names no place; leaving it out keeps the job honest (no location).
      if (place && !/^multiple locations$/i.test(place) && !locations.includes(place)) locations.push(place);
    }
  }

  const dateCell = cells.find((c, i) => i !== (r.linkedColumn ?? 0) && DATE_CELL.test((c ?? '').trim()));
  const parsed = dateCell ? new Date(`${dateCell.trim()} UTC`) : undefined;
  return {
    id,
    contestNo: r.contestNo,
    title,
    locations,
    postedDate: parsed && !Number.isNaN(parsed.getTime()) ? parsed.toISOString() : undefined,
  };
}

/** Taleo writes places broadest first, "United States-Colorado-Denver": turn that into "Denver, Colorado, United States". */
function taleoPlace(raw: string): string {
  const place = raw.trim();
  const parts = place.split('-').map((p) => p.trim()).filter(Boolean);
  if (parts.length >= 2 && /^(united states|usa?|canada|india|united kingdom|uk|mexico|australia|germany|france)$/i.test(parts[0])) {
    return parts.reverse().join(', ');
  }
  return place;
}
