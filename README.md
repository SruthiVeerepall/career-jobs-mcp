# Career Jobs MCP

Finds jobs on **company career sites** (1,300+ companies) and job boards, matches them to
**your résumé**, puts them in an Excel sheet and a web page, and **fills job applications** for
you. It never presses Submit.

Use it from Claude (as an [MCP](https://modelcontextprotocol.io/) server) or from the command line.

## Contents

1. [What it does](#what-it-does)
2. [Install](#install)
3. [Daily use](#daily-use)
4. [Search](#search)
5. [Excel sheet and Job Quest Board](#excel-sheet-and-job-quest-board)
6. [Auto apply](#auto-apply)
7. [Use with Claude](#use-with-claude)
8. [Reference](#reference): configuration, company list, project structure, development
9. [Limitations](#limitations)

---

## What it does

- **Searches employers directly.** Greenhouse, Lever, Ashby, Workday, SmartRecruiters, Oracle,
  Eightfold, Phenom, SuccessFactors, iCIMS, UKG Pro, Workable, Jobvite, BambooHR, ADP, Taleo
  and other career sites, plus LinkedIn, BuiltIn and other boards. Company-site jobs are
  listed first.
- **Reads your résumé** (.pdf, .docx, .txt, .md, .html) for skills, years, role type and
  seniority. Any role works: a developer gets engineering jobs, a data analyst gets analyst jobs.
- **Filters strictly.** Last 3 days, US only, junior to Senior, no security clearance or
  citizenship requirement (checked in the job description).
- **Scores each job with a JD Match %.** See [How JD Match works](#how-jd-match-works).
- **Shows the years of experience each job asks for**, read from its description, so you can
  filter out "8+ years" or "10+ years" jobs. See [Years of experience](#years-of-experience).
- **Exports** to an Excel sheet and the Job Quest Board, with Applied? ticks, a daily goal and a
  streak.
- **Auto-fills applications** on Greenhouse, Ashby, Lever, Workable, Workday, Eightfold, Jobvite, BambooHR and Rippling.

## Install

Requires **Node.js 18+**. The clickable `jobquest://` links are Windows only; everything else
works on any OS.

```bash
git clone <repo-url> career-jobs-mcp
cd career-jobs-mcp
npm install      # also downloads the Chrome used for browser sites and auto apply
npm run build
```

## Daily use

```bash
# Once: check what is read from your résumé
node find-jobs-for-resume.mjs --resume "<path to résumé>" --profile-only

# Once: set up auto apply
node auto-apply.mjs --setup                              # LinkedIn, work authorization, sponsorship, pronouns, EEO
node install-auto-apply.mjs --resume "<path to résumé>"  # Windows: makes the ⚡ and ↻ links clickable

# Every day: sheet + page in one run
node export-jobs-xlsx.mjs --resume "<path to résumé>" --today --out jobs.xlsx --page job-quest.html

# Any time: rerun for a different window
node refresh-job-quest.mjs --days 7
```

Then open the sheet or the board, click **⚡ Auto apply** on a job, review the filled form and
press Submit yourself.

---

## Search

```bash
node find-jobs-for-resume.mjs --resume <path>                 # last 3 days
node find-jobs-for-resume.mjs --resume <path> --today         # last 24 hours
node find-jobs-for-resume.mjs --resume <path> --week --limit 50
node find-jobs-for-resume.mjs --resume <path> --max-years 7   # leave out jobs asking for 8+ years
node find-jobs-for-resume.mjs --resume <path> --json > jobs.json
```

| Flag | Effect |
|---|---|
| `--resume <path>` | Résumé file (required). Scanned PDFs can't be read. |
| `--today` / `--week` / `--days <n>` | Window (default 3 days) |
| `--limit <n>` | Maximum results |
| `--years <n>` / `--country <code>` | Override what was read from the résumé (`US`, `CA`, `ANY`…) |
| `--max-years <n>` | Drop jobs whose description asks for more than n years of experience (jobs stating no number are kept) |
| `--remote-only` | Remote jobs only |
| `--profile-only` | Show the parsed profile and stop |
| `--json` | JSON instead of a table |

Role types come from the **job titles you've held**, not the tools you list, so listing Docker
doesn't get you DevOps jobs. A "Manager" that names the role (Product Manager) is not counted
as seniority.

Without a résumé, `node find-java-24h.mjs` (`--today` / `--week`) searches with the default
Java / Full Stack profile described in `CLAUDE.md`.

### How JD Match works

**JD Match % = how much of what the job description asks for your résumé covers.**

- A skill used in your work history earns full credit; a skill only listed, or used in a side
  project, earns half.
- A skill the job repeats counts more; one under "preferred", "nice to have" or "a plus" counts
  half.
- Each skill is weighted for the kind of job: Terraform and Kubernetes weigh most in a DevOps
  job, SQL and Tableau in a data analyst job, Selenium in a QA job.
- A specific skill covers the general one: AWS counts as cloud, Jenkins as CI/CD.
- A job with no readable description shows N/A, never 0.

Real job descriptions list more skills than one person has, so about 60% and up is a good fit.

### Years of experience

Every job's description is read for the years of experience it asks for ("8+ years of
experience with Java"). Nothing is dropped by default; the number is shown so you can filter.

| Output | Where it shows | How to filter |
|---|---|---|
| Job Quest Board | An "8+ yrs exp" tag on the job (hover for the sentence it came from) | **Experience asked** chips: 0–2, 3–5, 6–7, 8–9, 10+, Not stated. Pick one or more to show only those jobs |
| Excel sheet | **Years Req.** column (the sentence is the cell's note) | Excel's number filter on that column |
| Search table / JSON | **Exp.** column, `yearsRequired` and `yearsEvidence` in JSON | `--max-years <n>` or `maxYearsRequired` |

- A range counts as its lower end ("3-5 years" is 3).
- With several numbers, the largest required one counts ("10+ years overall, 6+ in Java" is 10).
- A number under "preferred" or "nice to have" counts only when nothing is required.
- "…or 9 years in lieu of a degree" is not counted when a number with a degree is given.
- Years that aren't about you are ignored: the company's age, "18 years of age", "4-year
  degree", vesting.
- A job that states no number, or whose description could not be read, is **Not stated** and is
  never dropped.

## Excel sheet and Job Quest Board

```bash
node export-jobs-xlsx.mjs --resume <path>                                               # sheet only (job-results.xlsx)
node export-jobs-xlsx.mjs --resume <path> --today --out jobs.xlsx --page job-quest.html # sheet + page, published
node export-jobs-xlsx.mjs --resume <path> --html --out job-quest.html                   # page only
```

| Flag | Effect |
|---|---|
| `--resume <path>` | Match to this résumé and add **JD Match %** |
| `--today` / `--week` / `--month` / `--days <n>` | Window: 24h, 7, 30 or 1–30 days (default 3) |
| `--out <path>` | Sheet path (or the page path with `--html` / `--artifact`) |
| `--min-jd-match <n>` | Drop jobs below n% match (unscored jobs are kept) |
| `--page <path>` | Also write the Job Quest page, then publish it |
| `--no-publish` | Write the page but don't publish |
| `--publish-url <url>` | Publish to this board (default `$JOB_QUEST_URL`) |
| `--local-page <path>` | Also write a standalone copy of the page to open from disk |
| `--html` / `--artifact` | Write only the page (standalone / publish-ready) |

- **The sheet** has an **Applied?** checkbox per job (Excel 365; other apps show TRUE/FALSE), a
  **Years Req.** column, a running total, **Apply** and **⚡ Auto apply** links, and **↻ Today / 3 days / Week / Month**
  refresh links.
- **The Job Quest Board** shows the same jobs with a daily goal, a streak, top picks by JD match,
  **Experience asked** filter chips and Applied ticks. On claude.ai your ticks are saved to your account; opened from disk, they
  are saved in that browser.
- **Publishing** to claude.ai is done by a short unattended Claude Code session
  (`publish-job-page.mjs`), so it needs a recent Claude Code (the VS Code extension's bundled
  copy works). A failed publish never stops the export; retry with
  `node publish-job-page.mjs <page.html>`. New users: publish your page once from Claude Code to
  get your own board link, then set `JOB_QUEST_URL` to it (or keep using `--no-publish`).

### Refresh

A `--resume … --page …` run remembers where it wrote (in the git-ignored
`job-quest-outputs.json`). After that, choosing a window reruns the same export and updates the
sheet, the page files and the board together.

| Where | How |
|---|---|
| Excel ↻ links | A `jobquest://refresh` link opens a console window that shows progress |
| Terminal | `node refresh-job-quest.mjs --days 7` (`1`, `3`, `7`, `30`; `--detach`, `--status`) |

Your Applied? ticks are kept. If the sheet is open in Excel, it's saved, closed and reopened for
you. Asking for another window during a refresh queues it.

---

## Auto apply

Fills an application in a visible Chrome window from your résumé and your saved answers: name,
email, phone, location, work history, education, LinkedIn, your résumé file and the common
questions. **It never presses Submit and never types a password.**

```bash
node auto-apply.mjs --setup                          # answer the common questions once
node auto-apply.mjs --set sponsorship=no             # or change one answer
node install-auto-apply.mjs --resume <path>          # Windows: enable the clickable links
node auto-apply.mjs --resume <path> <job url>        # fill one form from the terminal
node auto-apply.mjs --resume <path> --show-data      # see what would be filled
```

| Flag | Effect |
|---|---|
| `--resume <path>` | Résumé to read and attach |
| `<job url>` | A supported job link (table below) or a job-board page |
| `--show-data` | Print the parsed contact, jobs and education, then stop |
| `--setup` / `--set key=value` | Save your one-time answers |
| `--link <jobquest://…>` | What a link click runs |

`install-auto-apply.mjs` also takes `--status` and `--uninstall`. Re-run it if you move the
folder or reinstall Node.

### Supported sites

| Site | Job link looks like | Notes |
|---|---|---|
| Greenhouse | `job-boards.greenhouse.io/<board>/jobs/<id>` | Also jobs shown on a company's own site (`stripe.com/jobs/…?gh_jid=…`, Toast, Block…) |
| Ashby | `jobs.ashbyhq.com/<company>/<job id>` | |
| Lever | `jobs.lever.co/<company>/<job id>` | |
| Workable | `jobs.workable.com/view/<id>` or `apply.workable.com/<company>/j/<code>` | The optional "+ Add" Education / Experience sections are left alone |
| Workday | `<company>.wd<N>.myworkdayjobs.com/…/job/…/<title>_<req id>` | You sign in; filled step by step (below) |
| Eightfold | `<company>.eightfold.ai/careers/job/<id>`, `explore.jobs.netflix.net`, `careers.qualcomm.com`, `apply.careers.microsoft.com`, `careers.lamresearch.com`, `careers.elcompanies.com` | Microsoft and Qualcomm ask you to sign in first (below) |
| Jobvite | `jobs.jobvite.com/<company>/job/<id>` | Some companies show a privacy notice first: you press Accept, then the form fills |
| BambooHR | `<company>.bamboohr.com/careers/<id>` | Street address, ZIP, desired pay and start date are left for you |
| Rippling | `ats.rippling.com/<board>/jobs/<job id>` | |
| Company career sites | `jobs.comcast.com/job/…`, `careers.chevron.com/job/…` (Radancy sites in the registry) | Only when the site's Apply button leads to one of the forms above (Comcast, Synchrony, Chevron → Workday) |

**Workday.** Each company has its own Workday account, so the application opens on *Create
Account / Sign In* and waits while you sign in. Then each step (My Information, My Experience,
Application Questions, Voluntary Disclosures, Self Identify) is filled as it opens; you press
**Save and Continue**, and Submit on the Review step.

- Every job and school on your résumé gets an entry. Entries Workday already made (from parsing
  your résumé or your last application) are completed, not duplicated.
- Chrome keeps the sign-in, so the next job at the same company usually skips to step 1.
- Each step's layout and a fill report are saved to the git-ignored `data/workday-debug/` (no
  typed values), so a field a company lays out differently can be fixed.

**Eightfold** (Lockheed Martin, Netflix, Microsoft, Qualcomm). The whole form is filled in one
go. Lockheed Martin and Netflix need no account. Microsoft and Qualcomm ask you to sign in on
their careers site: the window waits, and the form fills itself once it opens.

**Jobvite, BambooHR, Rippling.** No account. These forms name their fields differently for
every company, so each question is answered by its label: contact details, city and state,
LinkedIn, current company, and your saved answers. A question that is not clearly one of those
(ZIP code, salary, "tell us about…") is left and listed for you.

**Company career sites.** Some employers' job sites only list jobs and send **Apply** to
another system. For the Radancy sites in the registry, the export reads each listed job's
Apply link; when it leads to a supported form the job gets ⚡ Auto apply and that form is
opened. Sites that lead to iCIMS, SuccessFactors or Oracle (Schwab, Moody's, Ford) show only
**Apply ↗**.

### Jobs from job boards

Auto apply **never opens a board and never needs you to sign in to one**. When the sheet and
page are built, each board job (LinkedIn, BuiltIn, SimplyHired…) is looked up on the
**employer's own job site** by company, title and location:

- a company in the registry: its Greenhouse, Lever, Ashby or Workday board;
- any other company: a Greenhouse, Lever or Ashby board under the company's name, accepted only
  when the city or state agrees too.

A match gets ⚡ Auto apply. A job with no match shows only **Apply ↗** (mostly LinkedIn Easy
Apply, staffing agencies, and employers not in the registry). In a check of 60 recent board
jobs, 13 matched. Remotive and We Work Remotely link to employers without an account, so their
jobs are also followed through the board's Apply button.

### What gets filled

- **From setup:** LinkedIn, work authorization, sponsorship, pronouns and the voluntary EEO
  questions (each can be "decline"). Answers are matched by meaning; if no option clearly fits,
  the field is left for you.
- **Left for you:** job-specific questions, consent boxes, start dates, citizenship, relocation,
  office attendance, clearance questions, signatures and a current role's end date. The console
  lists them under "still needs you".
- **Other repeated questions** ("How did you hear about us?"): add them to `answers` in
  `apply-profile.json` (see `apply-profile.example.json`).
- **Where it works:** the ⚡ link in Excel, the button on the local page or the board in a
  browser, and the board in the Claude desktop app (which asks before opening Chrome).
- **Privacy:** your answers stay on your PC in the git-ignored `apply-profile.json`. A link
  carries only the job URL, never a file path.

---

## Use with Claude

**Claude Code:**

```bash
claude mcp add career-jobs node "/absolute/path/to/career-jobs-mcp/dist/index.js"
```

**Claude desktop app** (needed for the board's Auto apply button). Add this to
`claude_desktop_config.json`. `CACHE_DB_PATH` is required because the app starts the server
from `C:\Windows\System32`:

```json
"mcpServers": {
  "career-jobs": {
    "command": "node",
    "args": ["C:/path/to/career-jobs-mcp/dist/index.js"],
    "env": { "CACHE_DB_PATH": "C:/path/to/career-jobs-mcp/data/cache.db" }
  }
}
```

Then ask, for example: *"Here's my résumé, find jobs from the last 3 days"*, or *"Find Software
Engineer roles at Stripe and Netflix"*.

| Tool | What it does |
|---|---|
| `searchJobsForResume` | Résumé in, ranked apply links out (`resumePath` or `resumeText`, `postedWithinDays`, `limit`, `maxYearsRequired`, `format`) |
| `parseResume` | Show what was read from a résumé, without searching |
| `autoApplyJob` | Fill a Greenhouse, Ashby, Lever, Workable, Workday, Eightfold, Jobvite, BambooHR or Rippling application in Chrome (`applyUrl`, `resumePath`); never submits. A board job page is first looked up on the employer's own job site (`via`; `notFilled` says why when there is no match). Workday: returns `waitingForSignIn` / `followsSteps` and fills each step as it opens |
| `refreshJobQuest` | Rerun the daily export for 1, 3, 7 or 30 days and update every output |
| `searchCompanyJobs` | Search one company (`companyName`, `jobTitle`, `postedSince`…) |
| `searchMultipleCompanies` | Search a list of companies at once |
| `getJobDetails` | Full description of a cached job |
| `listCompanies` | All supported companies |
| `addCompanyCareerSite` | Add a company by its careers URL (Workday: `platformIdentifier: "tenant\|wdN\|site"`) |

---

## Reference

### Configuration

Optional `.env` (copy `.env.example`):

| Variable | Default | Meaning |
|---|---|---|
| `CACHE_DB_PATH` | `./data/cache.db` | SQLite cache location |
| `CACHE_TTL_HOURS` | `24` | Cache ceiling (shorter windows expire sooner) |
| `SCRAPE_TIMEOUT_MS` | `30000` | Per-request timeout |
| `RATE_LIMIT_PER_HOST_MS` | `2000` | Delay between requests to one host |
| `MAX_RETRIES` | `3` | Retries per request |
| `LOG_LEVEL` | `info` | `debug` / `info` / `warn` / `error` |
| `JOB_QUEST_URL` | — | Your Job Quest Board link for publishing |

### Maintaining the company list

```bash
node probe-registry.mjs --dry-run      # health-check every company (no changes)
node probe-registry.mjs                # same, and remove companies that are definitely gone
```

To add companies, put `Company Name|https://careers-url` lines in a file and run these on it, in
order:

1. `discover-companies.mjs`: finds Greenhouse, Lever, Ashby, SmartRecruiters and Workday boards.
2. `discover-companies-browser.mjs`: opens the remaining career pages in a browser. It also
   finds Oracle, Eightfold, Phenom, SuccessFactors, Radancy, iCIMS, Avature, UKG Pro,
   Workable, Jobvite, BambooHR, ADP and Taleo boards, and keeps one only if real, dated jobs
   can be read from it.
3. `validate-discovered.mjs`: prints job counts and sample jobs. Check they really belong to
   that company.
4. `merge-registry.mjs`: adds them to the registry, skipping any board already registered.

Run `npm run build` first; steps 2 to 4 use the compiled scrapers.

### Project structure

```
src/
  server.ts, index.ts     MCP server and its tools (src/tools/)
  scrapers/               company registry, orchestrator, one scraper per platform/board
  resume/                 résumé → profile, title matching, JD match, applicant data
  apply/                  Greenhouse, Ashby, Lever, Workable, Workday, Eightfold, Jobvite, BambooHR and Rippling auto-fill, answers by label (label-form.ts), board job → employer posting (employer-match.ts, board-link.ts), career-site job → its real form (career-site.ts), saved answers, jobquest:// links
  utils/                  filters, dates, clearance screen, years-of-experience reader, browser, cache helpers
templates/job-quest.html  the Job Quest Board page
find-jobs-for-resume.mjs  résumé search (CLI)
export-jobs-xlsx.mjs      Excel sheet + page (with xlsx-checkboxes.mjs, jobs-html.mjs, excel-session.mjs)
publish-job-page.mjs      publish the page to claude.ai
refresh-job-quest.mjs     rerun the daily export (with job-quest-outputs.mjs)
auto-apply.mjs            auto apply CLI and --setup
install-auto-apply.mjs    register jobquest:// links (jobquest-link.mjs handles clicks)
probe-registry.mjs, discover-*.mjs, validate-discovered.mjs, merge-registry.mjs, repair-*.mjs
test/                     node --test suites (npm test)
```

### Development

```bash
npm run build   # compile to dist/ (the scripts run dist/)
npm test        # build + run tests
npm run dev     # recompile on save
```

---

## Limitations

- A 24-hour window is mostly job-board results, because companies publish in batches. Use 3 days
  or a week for more company jobs.
- Jobs with no posting date are left out on purpose.
- JD Match does not compare the years of experience a job asks for with yours; the years are
  shown separately (see [Years of experience](#years-of-experience)). About 3 in 10 job
  descriptions state no number.
- Auto apply covers Greenhouse, Ashby, Lever, Workable, Workday, Eightfold, Jobvite, BambooHR and Rippling only (plus career-site jobs whose Apply link leads to one of them). SuccessFactors, iCIMS, Oracle, Taleo, UKG, ADP and Avature applications need an account and several steps, and are not filled.
  SmartRecruiters blocks automated browsers with a bot check, so it isn't supported.
- Board jobs get Auto apply only when the same job is found on the employer's own board (about
  1 in 5 in a check). Easy Apply is never automated.
- Browser-based sites (Apple, Amazon, Tesla, Delta) are slower and break more often than
  API-based ones.
- Indeed, ZipRecruiter and Glassdoor block automated access and aren't included.
- Be respectful: keep the rate limit on.

## License

MIT
