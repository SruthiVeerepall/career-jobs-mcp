import axios from 'axios';
import { cacheManager } from '../cache/cache-manager.js';
import { companyRegistry } from '../scrapers/company-registry.js';
import type { CompanyConfig } from '../types.js';
import { logger } from '../utils/logger.js';
import { applyFormFor } from './platforms.js';

// Career sites that only list jobs and send "Apply" to another system.
//
// A Radancy (TalentBrew) site such as jobs.comcast.com is the employer's job search; its job
// page carries one link, `<a class="job-apply" href="…">`, to the real application: Workday
// for Comcast, Synchrony and Chevron; iCIMS, SuccessFactors, Oracle or a chatbot for others.
// When that link is a form auto apply fills, the job gets ⚡ Auto apply and the filler opens
// that form. The job page is read with one plain GET; nothing is signed in to or clicked.
//
// Only registered companies' own career hosts are read (never a URL from a link or a page),
// and only an https link that `applyFormFor()` accepts is used.

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';
/** /job/<city>/<title>/<company id>/<job id>, with an optional language prefix. */
const JOB_PATH = /^\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?job\/[^/]+\/[^/]+\/\d+\/\d+\/?$/i;

let hosts: Map<string, CompanyConfig> | null = null;
function careerHosts(): Map<string, CompanyConfig> {
  if (!hosts) {
    hosts = new Map();
    for (const c of companyRegistry.list()) {
      if (c.platform === 'radancy' && c.platformIdentifier) hosts.set(c.platformIdentifier.toLowerCase(), c);
    }
  }
  return hosts;
}

/** The registered company whose career site this job page is on, or null for any other URL. */
export function careerSiteJobFor(url: string): CompanyConfig | null {
  let u: URL;
  try { u = new URL(url); } catch { return null; }
  if (u.protocol !== 'https:' || !JOB_PATH.test(u.pathname)) return null;
  return careerHosts().get(u.hostname.toLowerCase()) ?? null;
}

/** The job page's Apply link (`<a class="… job-apply …" href>`), whatever it points to. */
export function applyLinkIn(html: string): string | null {
  for (const tag of html.match(/<a\b[^>]*>/gi) ?? []) {
    const cls = tag.match(/\bclass\s*=\s*"([^"]*)"/i)?.[1] ?? '';
    if (!cls.split(/\s+/).includes('job-apply')) continue;
    const href = tag.match(/\bhref\s*=\s*"([^"]+)"/i)?.[1];
    if (href) return href.replace(/&amp;/g, '&').trim();
  }
  return null;
}

/**
 * The form behind a career-site job page, when auto apply fills it; else null. Remembered per
 * job URL (the `employer_links` cache), so a job page is read once.
 */
export async function careerSiteFormUrl(url: string): Promise<string | null> {
  if (!careerSiteJobFor(url)) return null;
  const known = cacheManager.getEmployerLink(url);
  if (known !== undefined) return known && applyFormFor(known) ? known : null;
  let link: string | null = null;
  try {
    const res = await axios.get<string>(url, { timeout: 20_000, responseType: 'text', headers: { 'User-Agent': UA, Accept: 'text/html' }, validateStatus: (s) => s === 200 });
    link = applyLinkIn(String(res.data));
  } catch (err) {
    // Not remembered: a timeout or a 5xx says nothing about the job.
    logger.warn(`Could not read the career-site job page ${url}`, err);
    return null;
  }
  const form = link && /^https:\/\//i.test(link) && applyFormFor(link) ? link : null;
  cacheManager.setEmployerLink(url, form);
  return form;
}

/** Resolve many career-site jobs, a few at a time. Returns job URL -> form URL (matches only). */
export async function matchCareerSiteJobs(urls: string[], concurrency = 4): Promise<Map<string, string>> {
  const out = new Map<string, string>();
  let next = 0;
  const worker = async () => {
    while (next < urls.length) {
      const url = urls[next++];
      const form = await careerSiteFormUrl(url).catch(() => null);
      if (form) out.set(url, form);
    }
  };
  await Promise.all(Array.from({ length: Math.min(concurrency, urls.length) }, worker));
  return out;
}
