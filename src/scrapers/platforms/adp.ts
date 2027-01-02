import axios from 'axios';
import type { JobListing, SearchFilters } from '../../types.js';
import { BaseScraper } from '../base-scraper.js';

interface AdpCode {
  codeValue?: string | null;
  longName?: string | null;
}

interface AdpLocation {
  address?: {
    cityName?: string | null;
    countrySubdivisionLevel1?: AdpCode | null;
    country?: AdpCode | null;
  } | null;
  nameCode?: AdpCode | null;
}

export interface AdpRequisition {
  reqId?: string;
  jobTitle?: string | null;
  publishedJobTitle?: string | null;
  postingDate?: string | null;
  jobDescription?: string | null;
  jobQualifications?: string | null;
  requisitionLocations?: AdpLocation[] | null;
}

interface AdpCareerSite {
  myJobsToken?: string;
  properties?: { myadpUrl?: string };
}

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';
const PAGE_SIZE = 50;
const SELECT = 'reqId,jobTitle,publishedJobTitle,jobDescription,jobQualifications,postingDate,requisitionLocations';

/**
 * ADP Recruiting career site (`myjobs.adp.com/<site>/cx`; older links
 * `recruiting.adp.com/srccar/public/RTI.home?c=…` redirect there).
 *
 * platformIdentifier: the career site's name in that URL, e.g. "northwindexternal".
 *
 * Two public calls, the same ones the site's own page makes:
 *   1. GET https://myjobs.adp.com/public/staffing/v1/career-site/<site>
 *        → `myJobsToken`, a token for this career site (no sign-in involved)
 *   2. GET https://my.adp.com/myadp_prefix/mycareer/public/staffing/v1/job-requisitions/apply-custom-filters
 *        with header `myjobstoken: <token>` and `$top` / `$skip` paging
 * Each requisition has `postingDate` (absolute), structured locations and the description.
 *
 * This is ADP Recruiting Management only. ADP Workforce Now career centres
 * (`workforcenow.adp.com/…/recruitment.html?cid=…`) are a different product.
 */
export class AdpScraper extends BaseScraper {
  async fetchJobs(filters: SearchFilters): Promise<JobListing[]> {
    const site = this.config.platformIdentifier;
    if (!site) throw new Error(`ADP scraper for ${this.config.name} missing platformIdentifier`);
    const timeout = Number(process.env.SCRAPE_TIMEOUT_MS ?? 30000);

    this.logProgress(`Fetching ADP: ${site}`);
    const careerSite = await this.rateLimitedFetch('myjobs.adp.com', async () => {
      const res = await axios.get<AdpCareerSite>(`https://myjobs.adp.com/public/staffing/v1/career-site/${encodeURIComponent(site)}`, {
        timeout,
        headers: { 'User-Agent': UA, Accept: 'application/json' },
      });
      return res.data;
    });
    const token = careerSite?.myJobsToken;
    if (!token) throw new Error(`ADP: career site "${site}" returned no token (not an ADP Recruiting site?)`);
    const api = `${careerSite.properties?.myadpUrl ?? 'https://my.adp.com'}/myadp_prefix/mycareer/public/staffing/v1/job-requisitions/apply-custom-filters`;

    const all: JobListing[] = [];
    const seen = new Set<string>();
    const scrapedAt = new Date().toISOString();
    for (let skip = 0; ; skip += PAGE_SIZE) {
      const data = await this.rateLimitedFetch('my.adp.com', async () => {
        const res = await axios.get<{ count?: number; jobRequisitions?: AdpRequisition[] }>(api, {
          timeout,
          params: { $select: SELECT, $top: PAGE_SIZE, $skip: skip, $filter: '', tz: 'America/New_York' },
          headers: { 'User-Agent': UA, Accept: 'application/json', myjobstoken: token, rolecode: 'manager', Referer: 'https://myjobs.adp.com/' },
        });
        return res.data;
      });
      const page = data.jobRequisitions ?? [];
      let added = 0;
      for (const r of page) {
        const title = (r.publishedJobTitle || r.jobTitle || '').trim();
        if (!r.reqId || !title || seen.has(r.reqId)) continue;
        seen.add(r.reqId);
        added++;
        const description = htmlToText(`${r.jobDescription ?? ''} ${r.jobQualifications ?? ''}`);
        all.push({
          id: r.reqId,
          companyName: this.config.name,
          title,
          locations: adpLocations(r),
          level: this.normalizeJobLevel(title),
          applyUrl: `https://myjobs.adp.com/${site}/cx/job-details?reqId=${r.reqId}`,
          postedDate: adpDate(r.postingDate),
          description: description || undefined,
          descriptionComplete: Boolean(description),
          sourceUrl: this.config.careerUrl,
          scrapedAt,
        });
      }
      if (page.length < PAGE_SIZE || added === 0 || all.length >= (data.count ?? Infinity)) break;
    }
    return all.filter((job) => this.matchesFilters(job, filters));
  }
}

/** "City, ST, Country" per location; a location with no address falls back to its label. */
export function adpLocations(r: AdpRequisition): string[] {
  const out: string[] = [];
  for (const loc of r.requisitionLocations ?? []) {
    const a = loc.address;
    const place = [a?.cityName, a?.countrySubdivisionLevel1?.codeValue ?? a?.countrySubdivisionLevel1?.longName, a?.country?.longName ?? a?.country?.codeValue]
      .filter(Boolean)
      .join(', ');
    const label = place || (loc.nameCode?.longName ?? '').trim();
    if (label && !out.includes(label)) out.push(label);
  }
  return out;
}

export function adpDate(raw: string | null | undefined): string | undefined {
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
    .replace(/\.(?:\s*\.)+/g, '.')
    .trim();
}
