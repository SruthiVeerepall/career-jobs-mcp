import type { Page } from 'puppeteer';
import type { JobListing, SearchFilters } from '../../types.js';
import { BaseScraper } from '../base-scraper.js';
import { getBrowser } from '../../utils/browser.js';

const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';
/** Avature serves 10 jobs a page whatever `jobRecordsPerPage` says. */
const PAGE_SIZE = 10;
const DETAIL_CONCURRENCY = 5;

export interface AvatureListItem {
  id: string;
  title: string;
  url: string;
  location?: string;
}

export interface AvatureDetail {
  postedDate?: string;
  description?: string;
}

/**
 * Avature career portal scraper (Delta Air Lines).
 *
 * platformIdentifier: "{host}|{portal path}", e.g. "delta.avature.net|en_US/careers".
 *
 * - The portal answers a plain HTTP client with an empty `202` (a browser check), so the
 *   first page is opened in the shared Chrome. Once that page has loaded, the remaining
 *   list pages and every job page are read with `fetch()` **from inside it** (same origin,
 *   same cookies), which is far cheaper than navigating to each.
 * - The list (`SearchJobs/?jobOffset=N`, 10 per page) has title, location and ref number
 *   but **no date**. The posting date and description are in each job page's JSON-LD
 *   (`datePosted`), so every job page is read. A job whose page cannot be read keeps no
 *   date and is dropped by the strict window, like any undated job.
 * - Locations come as "United States, Georgia, Atlanta." (country first, trailing period)
 *   and are turned into "Atlanta, Georgia, United States".
 */
export class AvatureScraper extends BaseScraper {
  async fetchJobs(filters: SearchFilters): Promise<JobListing[]> {
    const [host, portal] = (this.config.platformIdentifier ?? '').split('|');
    if (!host || !portal) {
      throw new Error(`Avature scraper for ${this.config.name} needs platformIdentifier "host|portal path"`);
    }
    const base = `https://${host}/${portal.replace(/^\/+|\/+$/g, '')}`;
    const listUrl = (offset: number) => `${base}/SearchJobs/?jobOffset=${offset}`;
    const maxPages = Number(process.env.AVATURE_MAX_PAGES ?? 40);

    const browser = await getBrowser();
    const page = await browser.newPage();
    try {
      await page.setUserAgent(UA);
      this.logProgress(`Fetching Avature: ${listUrl(0)}`);
      await page.goto(listUrl(0), { waitUntil: 'networkidle2', timeout: 60000 });

      const items = new Map<string, AvatureListItem>();
      let html = await page.content();
      for (let n = 0; n < maxPages; n++) {
        const found = parseAvatureList(html);
        const before = items.size;
        for (const item of found) if (!items.has(item.id)) items.set(item.id, item);
        // A short page is the last one; a page of repeats means the offset ran past the end.
        if (found.length < PAGE_SIZE || items.size === before) break;
        html = await fetchInPage(page, listUrl((n + 1) * PAGE_SIZE));
      }

      const list = [...items.values()];
      const details = new Map<string, AvatureDetail>();
      for (let i = 0; i < list.length; i += DETAIL_CONCURRENCY) {
        await Promise.all(list.slice(i, i + DETAIL_CONCURRENCY).map(async (item) => {
          details.set(item.id, parseAvatureDetail(await fetchInPage(page, item.url)));
        }));
      }

      const scrapedAt = new Date().toISOString();
      return list
        .map((item): JobListing => ({
          id: item.id,
          companyName: this.config.name,
          title: item.title,
          locations: item.location ? [item.location] : [],
          level: this.normalizeJobLevel(item.title),
          applyUrl: item.url,
          postedDate: details.get(item.id)?.postedDate,
          description: details.get(item.id)?.description,
          sourceUrl: this.config.careerUrl,
          scrapedAt,
        }))
        .filter((job) => this.matchesFilters(job, filters));
    } finally {
      await page.close().catch(() => undefined);
    }
  }
}

/** GET a same-origin URL from inside the loaded portal page; '' when it cannot be read. */
async function fetchInPage(page: Page, url: string): Promise<string> {
  try {
    return await page.evaluate(async (u: string) => {
      const res = await fetch(u, { credentials: 'include' });
      return res.ok ? await res.text() : '';
    }, url);
  } catch {
    return '';
  }
}

/** Jobs on one `SearchJobs` page. */
export function parseAvatureList(html: string): AvatureListItem[] {
  const items: AvatureListItem[] = [];
  for (const block of html.split(/<li[^>]*class="[^"]*\blist__item\b[^"]*"/i).slice(1)) {
    const link = block.match(/list__item__text__title[^>]*>\s*<a[^>]*href="([^"]+JobDetail[^"]+)"[^>]*>([\s\S]*?)<\/a>/i);
    if (!link) continue;
    const url = decodeEntities(link[1]);
    const id = url.match(/[?&]jobId=(\d+)/)?.[1] ?? url.match(/\/(\d+)(?:[?#]|$)/)?.[1];
    const title = text(link[2]);
    if (!id || !title) continue;
    const subtitle = block.match(/list__item__text__subtitle[^>]*>([\s\S]*?)<\/div>/i)?.[1] ?? '';
    const spans = [...subtitle.matchAll(/<span[^>]*>([\s\S]*?)<\/span>/gi)].map((m) => text(m[1]));
    const place = spans.find((s) => s && !/^ref\s*#/i.test(s));
    items.push({ id, title, url, location: place ? cityFirst(place) : undefined });
  }
  return items;
}

/** Posting date and description from a job page's JSON-LD `JobPosting`. */
export function parseAvatureDetail(html: string): AvatureDetail {
  for (const m of html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)) {
    let data: unknown;
    try {
      data = JSON.parse(m[1]);
    } catch {
      continue;
    }
    const posting = (Array.isArray(data) ? data : [data]).find(
      (d): d is { datePosted?: unknown; description?: unknown } =>
        typeof d === 'object' && d !== null && (d as { '@type'?: unknown })['@type'] === 'JobPosting',
    );
    if (!posting) continue;
    const date = typeof posting.datePosted === 'string' ? new Date(posting.datePosted) : undefined;
    return {
      postedDate: date && !Number.isNaN(date.getTime()) ? date.toISOString() : undefined,
      description: typeof posting.description === 'string' ? text(posting.description) || undefined : undefined,
    };
  }
  return {};
}

/** "United States, Georgia, Atlanta." → "Atlanta, Georgia, United States". */
function cityFirst(place: string): string {
  return place.replace(/\.\s*$/, '').split(',').map((p) => p.trim()).filter(Boolean).reverse().join(', ');
}

function text(html: string): string {
  return decodeEntities(html.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
}

function decodeEntities(s: string): string {
  return s
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;|&apos;/g, "'");
}
