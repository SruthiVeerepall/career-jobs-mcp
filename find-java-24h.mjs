/**
 * find-java-24h.mjs
 * Fast parallel search across ALL registry companies for roles matching the default candidate profile (CLAUDE.md rule #6).
 * Rules per CLAUDE.md:
 *   - Default window: 3 days (--today = 24hr, --week = 7 days)
 *   - Level: Junior to Senior only (≤5 yrs)
 *   - Location: US only
 *   - No security clearance
 *   - Resume-match: ≥60% profile alignment (score ≥ 5 from resume skill keywords in title)
 *
 * Performance model (see orchestrator.ts):
 *   Each company is fetched exactly ONCE — with no keyword — and the FULL job set is
 *   cached. All relevance decisions (target roles, resume score, level, location,
 *   clearance, date window) are then applied CLIENT-SIDE via matchesProfile() & friends.
 *   There is no per-keyword network fan-out: `matchesProfile` already encodes every
 *   target-role stem, so searching term-by-term would only re-fetch the same jobs.
 *   Network fetches = number of companies, bounded by SCRAPE_CONCURRENCY. This keeps
 *   the run time linear and predictable as the registry grows.
 */
import { companyRegistry } from './dist/scrapers/company-registry.js';
import { scrapeMany } from './dist/scrapers/orchestrator.js';
import { OVER_5YR, CLEARANCE, isUSJob, matchesProfile, resumeScore } from './dist/utils/job-filters.js';
import { parsePostedDate } from './dist/utils/posted-date.js';
import { screenRequirements } from './dist/utils/requirement-screen.js';
import { requiredYears, yearsLabel } from './dist/utils/experience-requirement.js';
import { JOB_BOARDS, bySourceThenScore, companySitesFirst, crossSourceKey, sourceOf } from './dist/utils/source-priority.js';

// Load all companies, excluding custom/oracle-orc (Puppeteer-based) platforms.
// Custom companies are mostly non-US (Tencent, Baidu, etc.) or have unreliable scrapers
// that crash with OOM when run in bulk. US custom companies (Amazon, Apple) can be added
// back individually if needed.
const ALL_SLUGS = [...companyRegistry.companies.values()]
  .filter(c => c.platform !== 'custom' && c.platform !== 'oracle-orc')
  .map(c => c.slug);

// Date window — default 3 days per CLAUDE.md
const DAY_MS = 86_400_000;
const WINDOW_DAYS = process.argv.includes('--today') ? 1
  : process.argv.includes('--week') ? 7
  : 3;
const WINDOW_LABEL = WINDOW_DAYS === 1 ? '24 hours' : `${WINDOW_DAYS} days`;
const API_SINCE = WINDOW_DAYS <= 1 ? 'today' : 'week';

// Concurrency ceiling (constant regardless of company count). Override with SCRAPE_CONCURRENCY.
const CONCURRENCY = Number(process.env.SCRAPE_CONCURRENCY ?? 24);

async function run() {
  console.log(`\nCLAUDE.md rules: Resume-match ≥60% | last ${WINDOW_LABEL} | Junior–Senior | US | No clearance`);
  console.log(`Profile: Java/Full Stack — Spring Boot, Angular, React, AWS, Kafka, Microservices`);
  console.log(`Fetch-once: ${ALL_SLUGS.length} companies | ${CONCURRENCY} concurrent | window=${API_SINCE}\n`);

  const start = Date.now();

  // ONE fetch per company (no jobTitle → full job set, cached). Bounded worker pool.
  const results = await scrapeMany(
    ALL_SLUGS,
    { postedSince: API_SINCE },
    {
      concurrency: CONCURRENCY,
      onProgress: (done, total) => {
        if (done % 25 === 0 || done === total) {
          process.stderr.write(`  ${done}/${total} companies done\n`);
        }
      },
    },
  );

  const elapsed = ((Date.now() - start) / 1000).toFixed(1);
  const grandTotalRaw = results.reduce((s, r) => s + r.jobs.length, 0);
  const failures = results.filter(r => r.error);

  console.log(`\nCompleted in ${elapsed}s`);
  console.log(`Raw total: ${grandTotalRaw} jobs across ${ALL_SLUGS.length} companies (API window: ${API_SINCE})`);
  if (failures.length > 0) console.log(`Failures: ${failures.length} companies unreachable`);
  // Name the job boards when they fail. They contribute most of the results, so a silent
  // LinkedIn 429 looks identical to "nothing matched" — which is exactly how a
  // rate-limited run gets mistaken for a broken filter.
  const boardFailures = failures.filter(r => JOB_BOARDS.has(r.company));
  for (const f of boardFailures) {
    console.log(`  !! ${f.company} FAILED — contributed 0 results this run: ${f.error}`);
  }

  // Apply CLAUDE.md filters + resume-match scoring, dedup across companies.
  const cutoff = Date.now() - WINDOW_DAYS * DAY_MS;
  const jobs = [];
  const seen = new Set();
  const seenOpening = new Set();
  // Postings the window dropped only because the source published no usable date.
  // The orchestrator applies that exclusion before we see the jobs, so take its count
  // (`undatedExcluded`) rather than counting locally — reported below so the exclusion
  // is visible rather than silent.
  let undatedDropped = results.reduce((n, r) => n + (r.undatedExcluded ?? 0), 0);

  // Company sites first, so a board repost of an opening already found on the employer's
  // own site is the copy dropped by the cross-source dedupe below.
  for (const company of companySitesFirst(results)) {
    if (company.error || !company.jobs.length) continue;
    for (const job of company.jobs) {
      const title = job.title || '';
      if (OVER_5YR.test(title)) continue;
      if (CLEARANCE.test(title)) continue;
      if (!isUSJob(job.locations)) continue;
      if (!matchesProfile(title)) continue;
      // Strict: an undated or unparseable posting cannot be shown to be inside the
      // window, so it is excluded. Previously it bypassed the check entirely.
      // `windowVerified` sources (LinkedIn) already applied the window against the real
      // timestamp; their published date is only day-precise, so re-cutting it here would
      // wrongly discard jobs they just certified.
      const posted = parsePostedDate(job.postedDate);
      if (!job.windowVerified) {
        if (posted === null) {
          undatedDropped++;
          continue;
        }
        if (posted < cutoff) continue;
      }
      const key = job.applyUrl || `${company.company}::${title}`;
      if (seen.has(key)) continue;
      seen.add(key);
      // Job-board results carry the real hiring company in companyName
      const employer = JOB_BOARDS.has(company.company) && job.companyName && job.companyName !== company.company
        ? job.companyName
        : company.company;
      const opening = crossSourceKey(employer, title);
      if (seenOpening.has(opening)) continue;
      seenOpening.add(opening);
      jobs.push({
        title,
        company: employer === company.company ? employer : `${employer} (via ${company.company})`,
        source: sourceOf(company.company),
        locations: (job.locations || []).join(' | ') || 'N/A',
        // Rendered in UTC on purpose. Date-only sources (LinkedIn) parse to UTC midnight,
        // so formatting in local time shifted them a day earlier — a job posted 21:00Z
        // yesterday displayed two calendar days back and looked stale despite being
        // inside the window. UTC keeps the printed date in the source's own frame.
        // "(repost)" marks a republished listing: the date is the repost time, so the
        // opening itself may be older. See JobListing.isRepost.
        postedDate:
          (posted === null
            ? 'within window'
            : new Date(posted).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                timeZone: 'UTC',
              })) + (job.isRepost ? ' (repost)' : ''),
        applyUrl: job.applyUrl || '',
        score: resumeScore(title),
        listing: job,
      });
    }
  }

  if (undatedDropped > 0) {
    console.log(`Excluded ${undatedDropped} postings whose source published no usable date (age unverifiable).`);
  }


  // CLAUDE.md rule #4 on the DESCRIPTION: the title check above only catches titles like
  // "Engineer (TS/SCI)"; "Must be a U.S. citizen" / "Secret clearance required" live in the body.
  const screened = await screenRequirements(jobs, (j) => j.listing);
  jobs.splice(0, jobs.length, ...screened.kept);
  // Years of experience each description asks for, shown in the "Exp." column.
  for (const j of jobs) j.yearsRequired = requiredYears(screened.descriptions.get(j)).years;
  if (screened.blocked.length > 0) {
    console.log(`Excluded ${screened.blocked.length} postings whose description requires a security clearance or US citizenship.`);
  }
  if (screened.unverified > 0) {
    console.log(`${screened.unverified} kept postings had no readable description — clearance/citizenship unchecked.`);
  }

  if (jobs.length === 0) {
    console.log(`\nNo matching jobs found in the last ${WINDOW_LABEL} across all ${ALL_SLUGS.length} companies.`);
    console.log('Try: node find-java-24h.mjs --week\n');
    return;
  }

  // Company career sites first (direct employer postings are the priority), boards after.
  jobs.sort(bySourceThenScore);

  console.log(`\nFound ${jobs.length} jobs (last ${WINDOW_LABEL} | Junior–Senior | US | No clearance | ≥60% resume match):`);
  let n = 0;
  for (const [heading, source] of [['From company career sites', 'company-site'], ['From job boards', 'job-board']]) {
    const rows = jobs.filter(j => j.source === source);
    console.log(`\n### ${heading} (${rows.length})\n`);
    if (rows.length === 0) {
      console.log('_None in this window._');
      continue;
    }
    console.log('| # | Title | Company | Location | Posted | Score | Exp. | Apply |');
    console.log('|---|-------|---------|----------|--------|-------|------|-------|');
    for (const job of rows) {
      const t = job.title.replace(/\|/g, '-');
      const c = job.company.replace(/\|/g, '-');
      const l = job.locations.replace(/\|/g, '/');
      const url = job.applyUrl ? `[Apply](${job.applyUrl})` : 'N/A';
      console.log(`| ${++n} | ${t} | ${c} | ${l} | ${job.postedDate} | ${job.score} | ${yearsLabel(job.yearsRequired) ? yearsLabel(job.yearsRequired) + ' yrs' : '—'} | ${url} |`);
    }
  }

  console.log(`\nTotal: ${jobs.length} jobs from ${ALL_SLUGS.length} companies in ${elapsed}s`);
  console.log(`Score key: Java=10, Spring Boot=10, Full Stack/Spring/Microservices=7, Angular/React/AWS/Kafka=5`);
}

run()
  .catch(err => {
    console.error('Fatal:', err.message);
    process.exitCode = 1;
  })
  // Close the shared headless Chrome, or an open browser keeps the process alive after
  // the results are printed.
  .finally(() => import('./dist/utils/browser.js').then((m) => m.closeSharedBrowser()));
