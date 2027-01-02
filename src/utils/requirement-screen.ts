// CLAUDE.md rule #4 — exclude jobs that require a security clearance or US citizenship.
//
// A title almost never carries these requirements; the description does ("Must be a U.S.
// citizen", "Active Secret clearance required"). So the title check in job-filters.ts is
// only the cheap first pass, and this module screens the DESCRIPTION of every job that
// survives résumé matching.
//
// Two traps drive the design:
//   - Boilerplate. Nearly every US posting says "without regard to … citizenship status"
//     in its EEO statement, and many say "no clearance required". A plain regex over the
//     whole text rejects them all. So text is screened sentence by sentence, and a
//     sentence that negates the requirement or is EEO/E-Verify boilerplate is skipped.
//   - Missing text. Several sources return no description in their list response. Those
//     are fetched per job (Workday, SmartRecruiters, LinkedIn detail endpoints; JSON-LD or
//     page text otherwise). A job whose description cannot be fetched is kept and counted
//     as unverified — dropping it would silently discard most of a board on one timeout.

import axios from 'axios';
import type { JobListing } from '../types.js';
import { hostFromUrl, rateLimiter } from './rate-limiter.js';
import { cacheManager } from '../cache/cache-manager.js';

export type RequirementKind = 'clearance' | 'citizenship';

export interface RequirementVerdict {
  blocked: boolean;
  kind?: RequirementKind;
  /** The sentence that triggered the block, trimmed — shown so a rejection can be audited. */
  evidence?: string;
}

// ── Text screen ─────────────────────────────────────────────────────────────

const CLEARANCE_PATTERNS: RegExp[] = [
  /\b(?:secret|top[\s-]secret|ts\s*\/\s*sci|ts-sci|dod|doe|q|security|government|federal)\s+(?:security\s+)?clearances?\b/i,
  /\b(?:active|current|existing|valid|interim)\s+(?:\w+\s+){0,3}clearances?\b/i,
  /\bclearances?\s+(?:is\s+|are\s+)?(?:required|needed|mandatory|necessary)\b/i,
  /\b(?:obtain|maintain|hold|possess|eligib\w*(?:\s+(?:to|for))?)\s+(?:and\s+maintain\s+)?(?:an?\s+|the\s+)?(?:\w+\s+){0,3}clearances?\b/i,
  /\bTS\s*\/\s*SCI\b|\bTS-SCI\b/i,
  /\b(?:SCI|SAP)\s+(?:eligibility|access|clearance)\b/i,
  /\b(?:eligib\w*|access)\s+(?:for|to)\s+(?:TS\s*\/\s*)?SCI\b/i,
  /\bfavorably\s+adjudicated\s+(?:SSBI|single[-\s]+scope\s+background\s+investigation)\b/i,
  /\bpolygraph\b/i,
  /\bpublic\s+trust\b/i,
];

/** "Clearance" in a non-security sense. */
const NON_SECURITY_CLEARANCE = /\b(?:medical|customs|tax|credit|financial|export|drug)\s+clearances?\b/i;

const CITIZEN_TERM = /\b(?:u\.?\s?s\.?|united\s+states|american)\s+citizen(?:s|ship)?\b/i;
const US_NATIONALITY_TERM =
  /\b(?:u\.?\s?s\.?|united\s+states|american)\s+(?:nationality|national(?:s)?)\b/i;
const US_PERSON_TERM = /\bU\.?\s?S\.?\s+persons?\b|\bITAR\b/i;
const REQUIREMENT_WORD =
  /\b(?:requir\w*|must|only|mandatory|necessary|need(?:ed|s)?|eligib\w*|restrict\w*|limit\w*|open\s+only\s+to|condition of employment)\b/i;

/** Sentences that mention the terms without imposing them. */
const BOILERPLATE =
  /discriminat|equal\s+(?:employment\s+)?opportunit|without\s+regard|regardless\s+of|irrespective\s+of|national\s+origin|protected\s+(?:veteran|class|status)|e-?verify|affirmative\s+action/i;
const NEGATED =
  /\b(?:no|not|n't|never|without)\b[^.;]{0,40}\b(?:clearance|citizen)|\b(?:clearance|citizenship)\s+(?:is\s+)?not\s+(?:required|needed|necessary)|\b(?:clearance|citizenship)\b[^.;:]{0,40}:\s*(?:none|n\/a|no|not\s+required)\b/i;
/** Company-wide hedging about SOME roles ("roles that carry sensitive requirements may be
 *  limited to…", Kodiak) — not a requirement of this job. A direct "this position requires"
 *  is unaffected. */
const HEDGED_GENERAL = /\b(?:some|certain|roles\s+that|positions\s+that)\b[^.;]{0,80}\bmay\b/i;
const OPTIONAL_CITIZENSHIP =
  /\b(?:citizen(?:s|ship)?|nationality|national(?:s)?)\b[^.;]{0,60}\b(?:preferred|desired|nice[- ]to[- ]have|bonus|optional|is\s+a\s+plus)\b/i;

const MAX_SEGMENT = 400;

/**
 * A run with no sentence punctuation — HTML bullets flattened to plain text — can merge a
 * whole list with the requirement after it (SpaceX: "...Gradle) ... weekends as needed ITAR
 * REQUIREMENTS: ... must be a U.S. citizen", 884 chars). Such runs used to be skipped as
 * too coarse, which let the requirement through. Split them at ALL-CAPS headings, then
 * into overlapping windows, so nothing goes unexamined.
 */
function splitLong(s: string): string[] {
  if (s.length <= MAX_SEGMENT * 2) return [s];
  const out: string[] = [];
  for (const part of s.split(/\s(?=[A-Z][A-Z &/-]{3,}:)/)) {
    if (part.length <= MAX_SEGMENT * 2) {
      out.push(part);
      continue;
    }
    for (let i = 0; i < part.length; i += MAX_SEGMENT) out.push(part.slice(Math.max(0, i - 100), i + MAX_SEGMENT));
  }
  return out;
}

function sentences(text: string): string[] {
  return text
    .replace(/\s+/g, ' ')
    // "U.S." holds two periods that would split "Must be a U.S. citizen" mid-requirement.
    .replace(/\bU\.\s?S\.(?:\s?A\.)?/g, 'US')
    .split(/(?<=[.!?;•])\s+|\s[-–•*]\s/)
    .flatMap(splitLong)
    .map((s) => s.trim())
    .filter(Boolean);
}

/** Screen description text for a clearance or citizenship requirement. */
export function screenRequirementText(text: string | undefined): RequirementVerdict {
  if (!text) return { blocked: false };
  for (const s of sentences(text)) {
    if (BOILERPLATE.test(s) || NEGATED.test(s) || HEDGED_GENERAL.test(s)) continue;
    if (OPTIONAL_CITIZENSHIP.test(s) && !/\b(?:require\w*|must|only|mandatory|necessary)\b/i.test(s)) {
      continue;
    }

    if (CLEARANCE_PATTERNS.some((p) => p.test(s)) && !NON_SECURITY_CLEARANCE.test(s)) {
      return { blocked: true, kind: 'clearance', evidence: s.slice(0, 200) };
    }
    // Citizenship: the term plus a requirement word, or a bare short bullet such as
    // "U.S. Citizenship" sitting in a requirements list.
    if (CITIZEN_TERM.test(s) && (REQUIREMENT_WORD.test(s) || s.length <= 40)) {
      return { blocked: true, kind: 'citizenship', evidence: s.slice(0, 200) };
    }
    if (US_NATIONALITY_TERM.test(s) && REQUIREMENT_WORD.test(s)) {
      return { blocked: true, kind: 'citizenship', evidence: s.slice(0, 200) };
    }
    // Export-control roles (ITAR "U.S. persons") exclude non-citizens just the same.
    if (US_PERSON_TERM.test(s) && REQUIREMENT_WORD.test(s)) {
      return { blocked: true, kind: 'citizenship', evidence: s.slice(0, 200) };
    }
  }
  return { blocked: false };
}

// ── Description fetch ───────────────────────────────────────────────────────

const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';
const FETCH_TIMEOUT_MS = 15000;

function htmlToText(html: string): string {
  return html
    .replace(/<(script|style|noscript)[^>]*>[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<\/(p|div|li|h\d|tr|br)\s*>|<br\s*\/?>/gi, '. ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Hosts that 429 on bursts, with the gap between their requests. The screen fetches 16
 * descriptions at once and `rateLimiter` does not serialize concurrent callers, so
 * LinkedIn got 16 simultaneous requests and refused ~90% of them (140 of 155 unread on a
 * `--today` run). One at a time with 429 backoff reads 25 of 25 at any gap; the gap only
 * trades retries for idle time (measured per 25: 1000ms → 41s, 400ms → 23s, 0ms → 16s).
 * 250ms halved a cold `--today` export (238s → 122s) with no extra unread descriptions.
 */
const SERIAL_HOSTS: Record<string, number> = { 'www.linkedin.com': 250 };
const MAX_429_RETRIES = 3;
/** After a host exhausts its 429 retries, skip it for this long rather than stall every remaining job. */
const THROTTLE_COOLDOWN_MS = 10 * 60_000;

const hostQueue = new Map<string, Promise<unknown>>();
const throttledUntil = new Map<string, number>();

function serialized<T>(host: string, fn: () => Promise<T>): Promise<T> {
  const gap = SERIAL_HOSTS[host];
  if (gap === undefined) return fn();
  const run = (hostQueue.get(host) ?? Promise.resolve()).then(fn);
  hostQueue.set(host, run.catch(() => undefined).then(() => sleep(gap)));
  return run;
}

function retryAfterMs(err: unknown): number | undefined {
  const header = axios.isAxiosError(err) ? err.response?.headers?.['retry-after'] : undefined;
  const seconds = Number(header);
  return Number.isFinite(seconds) && seconds > 0 ? Math.min(seconds * 1000, 30_000) : undefined;
}

async function get<T = unknown>(url: string, accept = 'application/json'): Promise<T> {
  const host = hostFromUrl(url);
  return serialized(host, async () => {
    for (let attempt = 0; ; attempt++) {
      if ((throttledUntil.get(host) ?? 0) > Date.now()) throw new Error(`${host} is throttling; skipped`);
      await rateLimiter.wait(host);
      try {
        const res = await axios.get<T>(url, {
          timeout: FETCH_TIMEOUT_MS,
          headers: { 'User-Agent': UA, Accept: accept },
        });
        return res.data;
      } catch (err) {
        if (!axios.isAxiosError(err) || err.response?.status !== 429) throw err;
        if (attempt >= MAX_429_RETRIES) {
          throttledUntil.set(host, Date.now() + THROTTLE_COOLDOWN_MS);
          throw err;
        }
        await sleep(retryAfterMs(err) ?? 2000 * 2 ** attempt);
      }
    }
  });
}

/** The JobPosting description embedded as schema.org JSON-LD, which most career pages carry for Google Jobs. */
function jsonLdDescription(html: string): string | undefined {
  for (const m of html.matchAll(/<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      const data = JSON.parse(m[1]);
      const nodes = Array.isArray(data) ? data : data['@graph'] ?? [data];
      for (const n of nodes) {
        if (n?.['@type'] === 'JobPosting' && typeof n.description === 'string') return htmlToText(n.description);
      }
    } catch {
      // malformed JSON-LD block — try the next one
    }
  }
  return undefined;
}

/**
 * List APIs often return a teaser, summary, or the first few lines of a JD. Treating every
 * string longer than 50 characters as authoritative let a clearance clause outside that
 * excerpt go unseen. Short API text is therefore provisional and must be backed by a detail
 * page before the requirement screen calls it verified.
 */
export function isCompleteScrapedDescription(
  job: Pick<JobListing, 'description' | 'descriptionComplete'>,
): boolean {
  return Boolean(job.description?.trim() && job.descriptionComplete);
}

async function fetchWorkday(url: string): Promise<string | undefined> {
  const m = url.match(/^https:\/\/([^.]+)\.(wd\d+)\.myworkdayjobs\.com\/(?:[a-z]{2}-[A-Z]{2}\/)?([^/]+)(\/job\/.+)$/);
  if (!m) return undefined;
  const [, tenant, wd, site, path] = m;
  const data = await get<{ jobPostingInfo?: { jobDescription?: string } }>(
    `https://${tenant}.${wd}.myworkdayjobs.com/wday/cxs/${tenant}/${site}${path}`,
  );
  const d = data.jobPostingInfo?.jobDescription;
  return d ? htmlToText(d) : undefined;
}

async function fetchSmartRecruiters(url: string): Promise<string | undefined> {
  const m = url.match(/jobs\.smartrecruiters\.com\/([^/]+)\/(\d+)/);
  if (!m) return undefined;
  const data = await get<{ jobAd?: { sections?: Record<string, { text?: string }> } }>(
    `https://api.smartrecruiters.com/v1/companies/${m[1]}/postings/${m[2]}`,
  );
  const sections = Object.values(data.jobAd?.sections ?? {});
  const text = sections.map((s) => s.text ?? '').join(' ');
  return text ? htmlToText(text) : undefined;
}

async function fetchLinkedIn(url: string): Promise<string | undefined> {
  const m = url.match(/linkedin\.com\/jobs\/view\/(?:[^/]*-)?(\d+)/);
  if (!m) return undefined;
  const html = await get<string>(`https://www.linkedin.com/jobs-guest/jobs/api/jobPosting/${m[1]}`, 'text/html');
  const body = String(html).match(/<div[^>]+class="[^"]*show-more-less-html__markup[^"]*"[^>]*>([\s\S]*?)<\/div>/i);
  return body ? htmlToText(body[1]) : undefined;
}

async function fetchGeneric(url: string): Promise<string | undefined> {
  const html = String(await get<string>(url, 'text/html,application/xhtml+xml'));
  const fromLd = jsonLdDescription(html);
  if (fromLd) return fromLd;
  const text = htmlToText(html);
  // A JS shell or generic careers landing page is not a full JD. Require job-specific
  // requirement language before using the rendered page as the authoritative description.
  return text.length > 400 &&
    /\b(?:requirements?|qualifications?|responsibilities|what you(?:'|’)ll do|about (?:the|this) role|job description)\b/i.test(text)
    ? text
    : undefined;
}

/** Best available description for a job: the scraped one, else fetched from its source. */
export async function fetchJobDescription(
  job: Pick<JobListing, 'description' | 'descriptionComplete' | 'applyUrl' | 'sourceUrl'>,
): Promise<string | undefined> {
  if (isCompleteScrapedDescription(job)) return job.description;
  const url = job.applyUrl || job.sourceUrl;
  if (!url || !/^https?:\/\//.test(url)) return undefined;
  if (/myworkdayjobs\.com/.test(url)) return fetchWorkday(url);
  if (/jobs\.smartrecruiters\.com/.test(url)) return fetchSmartRecruiters(url);
  if (/linkedin\.com\/jobs\/view/.test(url)) return fetchLinkedIn(url);
  return fetchGeneric(url);
}

function combinedDescription(job: JobListing, description?: string): string | undefined {
  const parts = [description, job.description, ...(job.requirements ?? [])]
    .map((part) => part?.trim())
    .filter((part, index, all): part is string => Boolean(part) && all.indexOf(part) === index);
  return parts.length ? parts.join('. ') : undefined;
}

// ── Screening a result set ──────────────────────────────────────────────────

export interface ScreenOutcome<T> {
  kept: T[];
  blocked: Array<{ item: T; verdict: RequirementVerdict }>;
  /** Excluded because there was no readable full description to check. */
  unverified: number;
  /** The description each kept item was screened on, for callers that score it further. */
  descriptions: Map<T, string>;
  /** Passed the screen but turned down by the caller's `accept` (e.g. asks for too many years). */
  rejected: T[];
}

type ScreenResult = RequirementVerdict & { verified: boolean; description?: string };

// Descriptions do not change within a posting's life, so a verdict is reused for the
// lifetime of the process (the MCP server is long-lived) instead of re-fetched per search.
const verdictCache = new Map<string, ScreenResult>();

async function screenOne(job: JobListing): Promise<ScreenResult> {
  const key = job.applyUrl || job.sourceUrl || `${job.companyName}::${job.id}`;
  const hit = verdictCache.get(key);
  if (hit) return hit;
  const scraped = job.description?.trim() || undefined;
  const url = job.applyUrl || job.sourceUrl;
  let detail = url ? cacheManager.getDescription(url) ?? undefined : undefined;
  let verified = detail !== undefined || isCompleteScrapedDescription(job);
  if (!verified) {
    try {
      detail = await fetchJobDescription(job);
    } catch {
      detail = undefined;
    }
    if (detail && url) cacheManager.setDescription(url, detail);
    verified = detail !== undefined;
  }
  const description = combinedDescription(job, detail);
  // The title is screened too, so a description fetch failure never un-blocks a title
  // like "Software Engineer (TS/SCI)".
  const verdict = screenRequirementText([job.title, description].filter(Boolean).join('. '));
  const result = { ...verdict, verified, description };
  // Only cache what was actually verified; a failed fetch deserves another try next search.
  if (result.verified || result.blocked) verdictCache.set(key, result);
  return result;
}

/**
 * Screen items in their given (ranked) order and drop those whose description requires a
 * clearance or US citizenship. With `stopAfter`, screening ends once that many items have
 * been kept — the rest are never fetched, which keeps a `limit`-ed search cheap.
 */
export async function screenRequirements<T>(
  items: T[],
  jobOf: (item: T) => JobListing,
  options: {
    concurrency?: number;
    stopAfter?: number;
    onProgress?: (done: number, total: number) => void;
    /** A further test on the description just read; a job failing it does not count towards `stopAfter`. */
    accept?: (item: T, description: string | undefined) => boolean;
  } = {},
): Promise<ScreenOutcome<T>> {
  const concurrency = Math.max(1, options.concurrency ?? 16);
  const outcome: ScreenOutcome<T> = { kept: [], blocked: [], unverified: 0, descriptions: new Map(), rejected: [] };

  // Fixed-size batches in rank order, so `stopAfter` keeps the best-ranked survivors.
  for (let i = 0; i < items.length; i += concurrency) {
    const batch = items.slice(i, i + concurrency);
    const verdicts = await Promise.all(batch.map((item) => screenOne(jobOf(item))));
    batch.forEach((item, j) => {
      const v = verdicts[j];
      if (v.blocked) {
        outcome.blocked.push({ item, verdict: { blocked: true, kind: v.kind, evidence: v.evidence } });
      } else if (!v.verified) {
        outcome.unverified++;
      } else if (options.accept && !options.accept(item, v.description)) {
        outcome.rejected.push(item);
      } else {
        outcome.kept.push(item);
        if (v.description) outcome.descriptions.set(item, v.description);
      }
    });
    options.onProgress?.(Math.min(i + concurrency, items.length), items.length);
    if (options.stopAfter !== undefined && outcome.kept.length >= options.stopAfter) break;
  }
  if (options.stopAfter !== undefined) outcome.kept = outcome.kept.slice(0, options.stopAfter);
  return outcome;
}
