import axios from 'axios';
import type { Frame } from 'puppeteer';
import type { JobListing, SearchFilters } from '../../types.js';
import { BaseScraper } from '../base-scraper.js';
import { getBrowser } from '../../utils/browser.js';
import { hostFromUrl } from '../../utils/rate-limiter.js';
import { withTimeout } from '../../utils/retry.js';


interface IcimsRawJob {
  href: string;
  title: string;
  location: string;
  postedDate: string;
}

/**
 * iCIMS scraper.
 *
 * platformIdentifier: "{tenant}" — e.g. "statefarm", "libertymutual" — or the portal's full
 * host when it is not careers-{tenant}.icims.com.
 *
 * iCIMS sites are JS-rendered and use a self-loading iframe pattern. The actual
 * job postings live in an inner frame at `careers-{tenant}.icims.com/jobs/...?in_iframe=1`.
 * We navigate to the search URL, then walk into the inner frame to extract postings.
 */
export class IcimsScraper extends BaseScraper {
  async fetchJobs(filters: SearchFilters): Promise<JobListing[]> {
    const tenant = this.config.platformIdentifier;
    if (!tenant) throw new Error(`iCIMS scraper for ${this.config.name} missing platformIdentifier`);

    // Most portals are careers-{tenant}.icims.com; some tenants name theirs differently
    // (externalportal-spirit.icims.com), so a full host is accepted as the identifier too.
    const baseHost = tenant.includes('.') ? `https://${tenant}` : `https://careers-${tenant}.icims.com`;
    const all: JobListing[] = [];
    const maxPages = Number(process.env.ICIMS_MAX_PAGES ?? 5);
    const seenIds = new Set<string>();

    for (let page = 0; page < maxPages; page++) {
      const url = `${baseHost}/jobs/search?ss=1&pr=${page}${
        filters.jobTitle ? `&searchKeyword=${encodeURIComponent(filters.jobTitle)}` : ''
      }`;
      this.logProgress(`Fetching iCIMS: ${url}`);

      const raw = await this.rateLimitedFetch(hostFromUrl(url), () => this.fetchPage(url));
      let added = 0;
      for (const r of raw) {
        const idMatch = r.href.match(/\/jobs\/(\d+)\//);
        const id = idMatch ? idMatch[1] : r.href;
        if (seenIds.has(id)) continue;
        seenIds.add(id);
        all.push({
          id,
          companyName: this.config.name,
          title: r.title,
          locations: r.location ? [r.location] : [],
          level: this.normalizeJobLevel(r.title),
          applyUrl: r.href.replace(/[?&]in_iframe=1/, ''),
          postedDate: r.postedDate || undefined,
          sourceUrl: this.config.careerUrl,
          scrapedAt: new Date().toISOString(),
        });
        added++;
      }
      if (added === 0) break;
    }

    await this.backfillDates(all);
    return all.filter((j) => this.matchesFilters(j, filters));
  }

  /**
   * Many tenants (Liberty Mutual, Northwestern Mutual) show no date in the search list,
   * so every job would be dropped by the strict window gate. Each detail page embeds the
   * schema.org JobPosting published to Google for Jobs, whose `datePosted` is absolute.
   * Plain HTTP is enough for the detail page — no browser needed.
   */
  private async backfillDates(jobs: JobListing[]): Promise<void> {
    const undated = jobs.filter((j) => !j.postedDate || Number.isNaN(Date.parse(j.postedDate)));
    if (undated.length === 0) return;
    this.logProgress(`Backfilling ${undated.length} undated postings from detail pages`);
    const timeout = Number(process.env.SCRAPE_TIMEOUT_MS ?? 30000);
    let next = 0;
    const worker = async (): Promise<void> => {
      while (next < undated.length) {
        const job = undated[next++];
        const url = `${job.applyUrl}${job.applyUrl.includes('?') ? '&' : '?'}in_iframe=1`;
        try {
          const res = await this.rateLimitedFetch(hostFromUrl(url), () =>
            axios.get<string>(url, {
              timeout,
              responseType: 'text',
              headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' },
            }),
          );
          const m = String(res.data).match(/"datePosted"\s*:\s*"([^"]+)"/);
          job.postedDate = m && !Number.isNaN(Date.parse(m[1])) ? m[1] : undefined;
        } catch {
          // Leave it undated; the orchestrator's strict gate excludes it.
          job.postedDate = undefined;
        }
      }
    };
    await Promise.all(Array.from({ length: Math.min(6, undated.length) }, worker));
  }

  private async fetchPage(url: string): Promise<IcimsRawJob[]> {
    const timeout = Number(process.env.SCRAPE_TIMEOUT_MS ?? 30000);
    const browser = await getBrowser();
    const p = await browser.newPage();
    try {
      await p.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36');
      await p.setViewport({ width: 1280, height: 800 });
      await withTimeout(p.goto(url, { waitUntil: 'networkidle2' }), timeout, `goto ${url}`);
      // Give the inner frame time to render
      await new Promise((r) => setTimeout(r, 2500));

      // Some tenants (Alaska Airlines, Spirit) put the portal behind a "confirm you are
      // human" check. That is not an empty board: say so instead of reporting 0 jobs, and
      // do not try to get past it.
      const title = await p.title().catch(() => '');
      if (/confirm you are human|verify you are human|human verification|just a moment/i.test(title)) {
        throw new Error(`iCIMS portal ${hostFromUrl(url)} is behind a bot check ("${title}")`);
      }

      // Find the inner content frame (the one not equal to main URL)
      let target: Frame | null = null;
      for (const f of p.frames()) {
        if (!f.url() || f.url() === 'about:blank') continue;
        if (f === p.mainFrame()) continue;
        target = f;
        break;
      }
      // Fall back to main frame if no inner frame is content-bearing
      const frame = target ?? p.mainFrame();

      const jobs = await frame.evaluate(() => {
        // Group anchors by job ID; pick the best title across all anchors for each ID.
        const JUNK_TITLES = /^(apply now|read more|view all|see more|click here|welcome|log\b|sign\b|skip|events?|jobs sign in|search|home|continue|next|previous|close|cancel)/i;
        const byId = new Map<string, { href: string; title: string; location: string; postedDate: string }>();
        const anchors = Array.from(document.querySelectorAll('a[href*="/jobs/"]')) as HTMLAnchorElement[];
        for (const a of anchors) {
          const href = a.href || '';
          const m = href.match(/\/jobs\/(\d+)/);
          if (!m) continue;
          const id = m[1];

          const raw = (a.textContent || '').trim();
          const lines = raw.split('\n').map((s) => s.trim()).filter(Boolean);
          let title = '', location = '', postedDate = '';
          if (lines[0] === 'Title' && lines[1]) title = lines[1];
          else title = lines[0] || '';
          for (const ln of lines) {
            if (/^Location\b/i.test(ln)) location = ln.replace(/^Location\s*/i, '').trim();
            else if (/^Posted/i.test(ln)) postedDate = ln.replace(/^Posted\s*Date?\s*/i, '').trim();
          }
          if (!location) {
            const tr = a.closest('tr');
            if (tr) {
              const cells = Array.from(tr.querySelectorAll('td'));
              for (const c of cells) {
                const txt = (c.textContent || '').trim();
                if (/US-|, [A-Z]{2}\b|Remote/.test(txt) && !/^Title/i.test(txt)) { location = txt; break; }
              }
            }
          }

          // Skip junk titles (we'll keep looking for the real one for this job ID)
          const isJunk = !title || JUNK_TITLES.test(title) || title.length < 4;

          const existing = byId.get(id);
          if (!existing) {
            byId.set(id, { href, title: isJunk ? '' : title, location, postedDate });
          } else {
            // Upgrade existing entry with better data
            if (!existing.title && !isJunk) existing.title = title;
            else if (!isJunk && title.length > existing.title.length) existing.title = title;
            if (!existing.location && location) existing.location = location;
            if (!existing.postedDate && postedDate) existing.postedDate = postedDate;
            // Prefer non-iCIMS apply URL when available (some companies redirect to their own domain)
            if (existing.href.includes('icims.com') && !href.includes('icims.com')) {
              existing.href = href;
            }
          }
        }
        // Drop entries whose title is still empty (no good text was found)
        return Array.from(byId.values()).filter((j) => j.title);
      });
      return jobs;
    } finally {
      await p.close();
    }
  }
}
