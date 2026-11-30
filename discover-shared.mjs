// Shared by discover-companies-browser.mjs, validate-discovered.mjs and merge-registry.mjs:
// the platforms that have no public "list a board by name" API (Oracle, Eightfold, Phenom,
// SuccessFactors, Radancy, iCIMS, Avature). Their identifier is read from the company's own
// career page, and a board counts as verified only when the project's scraper (dist/) reads
// dated jobs from it. Run `npm run build` first.
import { companyRegistry } from './dist/scrapers/company-registry.js';
import { parsePostedDate } from './dist/utils/posted-date.js';
import { isUSJob } from './dist/utils/job-filters.js';

export { closeSharedBrowser } from './dist/utils/browser.js';

/** Verified with one call to the ATS's public API. */
export const API_PLATFORMS = ['greenhouse', 'lever', 'ashby', 'smartrecruiters', 'workday'];
/** Verified by scraping, tried in this order. */
export const SCRAPED_PLATFORMS = ['eightfold', 'oracle-orc', 'phenom', 'successfactors', 'radancy', 'icims-jra', 'icims', 'avature', 'ukg', 'workable', 'jobvite', 'bamboohr', 'adp', 'taleo'];

/** First path segments that are part of the site, not a company's slug. */
const WORKABLE_NOT_AN_ACCOUNT = /^(api|j|assets|static|careers|jobs|view|search|cdn-cgi)$/i;
const JOBVITE_NOT_A_COMPANY = /^(api|assets|static|__assets__|support|login)$/i;
const BAMBOO_NOT_A_COMPANY = /^(www|app|api|resources|images|static|cdn|documentation|partners|help|marketplace)$/i;

const ICIMS_NOT_A_PORTAL = /^(www|cdn\d*|c-\d+|login|employee-|internal|onboarding-|hris-|api)/i;

/**
 * A platform whose identifier is inside a URL the career page requests or links to.
 * Returns null for anything else.
 */
export function detectScraped(rawUrl) {
  let u;
  try { u = new URL(rawUrl); } catch { return null; }
  const host = u.hostname.toLowerCase();

  // Eightfold: https://{host}/api/apply/v2/jobs?domain={domain} (or /api/pcsx/search)
  const domain = u.searchParams.get('domain');
  if (domain && /^[a-z0-9.-]+\.[a-z]{2,}$/i.test(domain) && (host.endsWith('.eightfold.ai') || /\/api\/(apply|pcsx)\//.test(u.pathname))) {
    return { platform: 'eightfold', identifier: `${host}|${domain.toLowerCase()}` };
  }

  // Oracle Recruiting: https://{host}/hcmUI/CandidateExperience/en/sites/{site}/…, or the
  // REST call's finder "…siteNumber={site}…"
  if (host.endsWith('.oraclecloud.com')) {
    const site = u.pathname.match(/\/CandidateExperience\/[^/]+\/sites\/([A-Za-z0-9_-]+)/)?.[1]
      ?? decodeURIComponent(u.search).match(/siteNumber=([A-Za-z0-9_-]+)/)?.[1];
    if (site) return { platform: 'oracle-orc', identifier: `${host}|${site}` };
  }

  // iCIMS classic portal: careers-{tenant}.icims.com, or another portal host on a jobs path
  if (host.endsWith('.icims.com')) {
    const sub = host.slice(0, -'.icims.com'.length);
    if (ICIMS_NOT_A_PORTAL.test(sub)) return null;
    if (sub.startsWith('careers-')) return { platform: 'icims', identifier: sub.slice('careers-'.length) };
    if (/^\/jobs(\/|$)/.test(u.pathname)) return { platform: 'icims', identifier: host };
  }

  // Avature: https://{host}/{locale}/{portal}/SearchJobs
  if (host.endsWith('.avature.net')) {
    const portal = u.pathname.match(/^\/((?:[a-z]{2}_[A-Z]{2}\/)?[A-Za-z0-9_-]+)\/(?:SearchJobs|JobDetail)\b/)?.[1];
    if (portal) return { platform: 'avature', identifier: `${host}|${portal}` };
  }

  // UKG Pro (UltiPro): https://{host}/{tenant}/JobBoard/{board id}/
  if (/^recruiting\d*\.ultipro\.com$/.test(host)) {
    const m = u.pathname.match(/^\/([A-Za-z0-9]+)\/JobBoard\/([0-9a-f]{8}-[0-9a-f-]{27})/i);
    if (m) return { platform: 'ukg', identifier: `${host}|${m[1]}|${m[2].toLowerCase()}` };
  }

  // Workable company page: https://apply.workable.com/{account}/ (or {account}.workable.com)
  if (host === 'apply.workable.com') {
    const account = u.pathname.match(/^\/(?:api\/v\d\/(?:widget\/)?accounts\/)?([a-z0-9-]+)(?:\/|$)/i)?.[1];
    if (account && !WORKABLE_NOT_AN_ACCOUNT.test(account)) return { platform: 'workable', identifier: account.toLowerCase() };
  }

  // Jobvite careers site: https://jobs.jobvite.com/{company}/…
  if (host === 'jobs.jobvite.com') {
    const company = u.pathname.match(/^\/(?:careers\/)?([a-z0-9-]+)(?:\/|$)/i)?.[1];
    if (company && !JOBVITE_NOT_A_COMPANY.test(company)) return { platform: 'jobvite', identifier: company.toLowerCase() };
  }

  // Taleo Enterprise: https://{tenant}.taleo.net/careersection/{section}/jobsearch.ftl
  if (host.endsWith('.taleo.net') && !host.endsWith('.tbe.taleo.net')) {
    const section = u.pathname.match(/^\/careersection\/([A-Za-z0-9_-]+)\/[a-z]+\.ftl/i)?.[1];
    if (section && !/^(rest|theme)$/i.test(section)) return { platform: 'taleo', identifier: `${host}|${section}` };
  }

  // ADP Recruiting: https://myjobs.adp.com/{site}/cx/… (the site's own API names it too)
  if (host === 'myjobs.adp.com') {
    const site = u.pathname.match(/^\/(?:public\/staffing\/v\d\/career-site\/)?([A-Za-z0-9_-]+)(?:\/cx(?:\/|$)|$)/)?.[1];
    if (site && !/^(public|cx|workforcenow|static|assets)$/i.test(site)) return { platform: 'adp', identifier: site };
  }

  // BambooHR careers site: https://{company}.bamboohr.com/careers (or /jobs)
  if (host.endsWith('.bamboohr.com')) {
    const company = host.slice(0, -'.bamboohr.com'.length);
    if (!BAMBOO_NOT_A_COMPANY.test(company) && /^\/(careers|jobs)(\/|$)/.test(u.pathname)) return { platform: 'bamboohr', identifier: company };
  }
  return null;
}

/**
 * Platforms whose identifier is simply the career site's own host. A URL or page markup
 * mentioning the vendor says which scraper to try against that host.
 */
export function hostPlatformSignals(text) {
  const out = [];
  if (/phenompeople|\.phenom\.com/i.test(text)) out.push('phenom');
  if (/successfactors|sapsf\.com|jobs2web/i.test(text)) out.push('successfactors');
  if (/tbcdn|talentbrew|radancy/i.test(text)) out.push('radancy');
  if (/icims\.com/i.test(text)) out.push('icims-jra');
  return out;
}

const DAY = 86_400_000;

/**
 * Scrape a candidate board with the project's own scraper.
 * `ok` is the registry rule: at least one job, and at least one with a usable date.
 */
export async function scrapeCheck({ name, platform, identifier }, timeoutMs = 180_000) {
  const config = { name, slug: `probe-${platform}`, careerUrl: 'https://example.com', platform, platformIdentifier: identifier };
  let timer;
  try {
    const jobs = await Promise.race([
      companyRegistry.createScraper(config).fetchJobs({}),
      new Promise((_, reject) => { timer = setTimeout(() => reject(new Error(`timed out after ${timeoutMs / 1000}s`)), timeoutMs); }),
    ]);
    const stamp = (j) => parsePostedDate(j.postedDate);
    const dated = jobs.filter((j) => stamp(j) !== null);
    const us = jobs.filter((j) => (j.locations ?? []).length > 0 && isUSJob(j.locations));
    return {
      ok: jobs.length > 0 && dated.length > 0,
      count: jobs.length,
      dated: dated.length,
      us: us.length,
      recent: dated.filter((j) => Date.now() - stamp(j) < 30 * DAY).length,
      // US jobs first: they are what shows whether the board is the right company's.
      sample: [...us, ...jobs].slice(0, 3).map((j) => `${j.title} @ ${(j.locations ?? []).join('; ') || 'no location'}`),
    };
  } catch (e) {
    return { ok: false, count: 0, dated: 0, us: 0, recent: 0, sample: [], error: String(e?.message ?? e).slice(0, 120) };
  } finally {
    clearTimeout(timer);
  }
}

/** `platform|identifier` of every registered board, lower-cased (one board, one entry). */
export function registeredBoards(registrySource) {
  const out = new Set();
  for (const m of registrySource.matchAll(/platform:\s*'([^']+)',\s*platformIdentifier:\s*(?:"([^"]+)"|'([^']+)')/g)) {
    out.add(`${m[1]}|${(m[2] ?? m[3]).toLowerCase()}`);
  }
  return out;
}
