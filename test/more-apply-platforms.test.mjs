import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { jobviteFormUrl, residenceChoice } from '../dist/apply/jobvite.js';
import { bambooFormUrl } from '../dist/apply/bamboohr.js';
import { ripplingFormUrl, locationResult } from '../dist/apply/rippling.js';
import { applyFormFor } from '../dist/apply/platforms.js';
import { autoApplyLink, parseAutoApplyLink } from '../dist/apply/protocol.js';
import { choiceAnswer, formFacts, matchOption, textAnswer } from '../dist/apply/label-form.js';
import { applyLinkIn, careerSiteJobFor } from '../dist/apply/career-site.js';
import { eightfoldFormUrl } from '../dist/apply/eightfold.js';
import { fillJobvite, openJobviteForm } from '../dist/apply/jobvite.js';
import { getBrowser, closeSharedBrowser } from '../dist/utils/browser.js';

after(() => closeSharedBrowser());

const UUID = '162aba12-d1b2-4d56-bf7b-5099f1261180';

// [job URL, the form auto apply opens]
const JOBVITE = [
  ['https://jobs.jobvite.com/northwind/job/oEk9Bfws', 'https://jobs.jobvite.com/northwind/job/oEk9Bfws/apply'],
  ['https://jobs.jobvite.com/northwind/job/oEk9Bfws/apply', 'https://jobs.jobvite.com/northwind/job/oEk9Bfws/apply'],
  ['https://jobs.jobvite.com/careers/northwind/job/oEk9Bfws?__jvst=Career+Site', 'https://jobs.jobvite.com/northwind/job/oEk9Bfws/apply'],
];
const BAMBOO = [
  ['https://northwind.bamboohr.com/careers/808', 'https://northwind.bamboohr.com/careers/808'],
  ['https://northwind.bamboohr.com/jobs/808/', 'https://northwind.bamboohr.com/careers/808'],
  ['https://northwind.bamboohr.com/jobs/view.php?id=808&source=x', 'https://northwind.bamboohr.com/careers/808'],
];
const RIPPLING = [
  [`https://ats.rippling.com/northwind/jobs/${UUID}`, `https://ats.rippling.com/northwind/jobs/${UUID}`],
  [`https://ats.rippling.com/northwind/jobs/${UUID}/apply?jobBoardSlug=northwind&step=application`, `https://ats.rippling.com/northwind/jobs/${UUID}`],
  [`https://ats.rippling.com/en-GB/northwind/jobs/${UUID}`, `https://ats.rippling.com/northwind/jobs/${UUID}`],
];
const NOT_JOBS = [
  'http://jobs.jobvite.com/northwind/job/oEk9Bfws', // not https
  'https://jobs.jobvite.com/northwind/jobs', // a board, not a job
  'https://jobs.jobvite.com/careers/job/oEk9Bfws', // no company
  'https://jobs.jobvite.com/northwind/job/oEk9Bfws/share', // not the job or its form
  'https://jobs.jobvite.com.evil.example/northwind/job/oEk9Bfws',
  'https://evil.example/jobs.jobvite.com/northwind/job/oEk9Bfws',
  'https://northwind.bamboohr.com/careers', // a board
  'https://northwind.bamboohr.com/careers/808/detail',
  'https://www.bamboohr.com/careers/808', // BambooHR's own site
  'http://northwind.bamboohr.com/careers/808',
  'https://northwind.bamboohr.com.evil.example/careers/808',
  'https://ats.rippling.com/northwind/jobs', // a board
  'https://ats.rippling.com/northwind/jobs/12345',
  `http://ats.rippling.com/northwind/jobs/${UUID}`,
  `https://ats.rippling.com.evil.example/northwind/jobs/${UUID}`,
  `https://app.rippling.com/northwind/jobs/${UUID}`,
];

test('Jobvite, BambooHR and Rippling job URLs map to their application form; other URLs do not', () => {
  for (const [job, form] of JOBVITE) assert.equal(jobviteFormUrl(job), form, job);
  for (const [job, form] of BAMBOO) assert.equal(bambooFormUrl(job), form, job);
  for (const [job, form] of RIPPLING) assert.equal(ripplingFormUrl(job), form, job);
  for (const u of NOT_JOBS) {
    assert.equal(jobviteFormUrl(u) ?? bambooFormUrl(u) ?? ripplingFormUrl(u), null, u);
    assert.equal(applyFormFor(u), null, u);
    assert.equal(autoApplyLink(u), null, u);
  }
});

test('the new platforms go through the one platform lookup, so links, the sheet and the board offer them', () => {
  for (const [list, platform] of [[JOBVITE, 'jobvite'], [BAMBOO, 'bamboohr'], [RIPPLING, 'rippling']]) {
    for (const [job, form] of list) {
      assert.deepEqual(applyFormFor(job), { platform, formUrl: form }, job);
      assert.equal(parseAutoApplyLink(autoApplyLink(job)), job);
    }
  }
});

test("the board's JOBVITE_JOB / BAMBOO_JOB / RIPPLING_JOB regexes agree with the form URL functions", () => {
  const html = fs.readFileSync(new URL('../templates/job-quest.html', import.meta.url), 'utf8');
  const grab = (name) => new Function(`return ${html.match(new RegExp(`var ${name} = (\\/.+\\/i);`))[1]}`)();
  const all = [...JOBVITE, ...BAMBOO, ...RIPPLING].map(([u]) => u).concat(NOT_JOBS);
  for (const [name, fn] of [['JOBVITE_JOB', jobviteFormUrl], ['BAMBOO_JOB', bambooFormUrl], ['RIPPLING_JOB', ripplingFormUrl]]) {
    const re = grab(name);
    for (const u of all) assert.equal(re.test(u), fn(u) !== null, `${name}: ${u}`);
  }
});

test('Eightfold on the two more registered career hosts', () => {
  assert.equal(eightfoldFormUrl('https://careers.lamresearch.com/careers/job/1099556687252'), 'https://careers.lamresearch.com/careers/apply?pid=1099556687252');
  assert.equal(eightfoldFormUrl('https://careers.elcompanies.com/careers/job/1168276168319'), 'https://careers.elcompanies.com/careers/apply?pid=1168276168319');
  assert.equal(eightfoldFormUrl('https://careers.example.com/careers/job/1168276168319'), null);
});

// ---- answers by label (Jobvite / BambooHR / Rippling have no stable field names) ----

const applicant = {
  firstName: 'Jordan', lastName: 'Ellis', fullName: 'Jordan Ellis', email: 'jordan@example.com', phone: '555-010-2233',
  city: 'Denver', state: 'CO', linkedin: 'https://linkedin.com/in/jordan-ellis-example', github: 'https://github.com/jordan-ellis-example',
  experience: [{ company: 'Northwind Traders', title: 'Senior Software Engineer', current: true }], education: [],
};
const facts = formFacts(applicant, [{ question: 'how did you hear', answer: 'Company website' }],
  { standard: { workAuthorized: 'yes', sponsorship: 'no', gender: 'decline', veteran: 'no' } });

test('text boxes: only what the résumé or the saved answers hold; everything else is left', () => {
  const t = (label) => textAnswer(label, facts);
  // Real labels (Jobvite: Egnyte, Varonis; BambooHR; Rippling).
  assert.equal(t('First Name*'), 'Jordan');
  assert.equal(t('Last name'), 'Ellis');
  assert.equal(t('Email*'), 'jordan@example.com');
  assert.equal(t('Cell Phone*'), '555-010-2233');
  assert.equal(t('Phone number'), '555-010-2233');
  assert.equal(t('City*'), 'Denver');
  assert.equal(t('State'), 'Colorado');
  assert.equal(t('Country'), 'United States');
  assert.equal(t('LinkedIn URL'), 'https://linkedin.com/in/jordan-ellis-example');
  assert.equal(t('LinkedIn Link'), 'https://linkedin.com/in/jordan-ellis-example');
  assert.equal(t('Website, Blog or Portfolio'), 'https://github.com/jordan-ellis-example');
  assert.equal(t('Current company'), 'Northwind Traders');
  assert.equal(t('How did you hear about this job?'), 'Company website');
  // Not on a résumé: never guessed.
  for (const label of ['Zip*', 'Address *', 'Desired Pay', 'Date Available', 'What is your desired salary?', 'Who referred you for this position?',
    'Preferred First Name', 'Middle Name', 'May we text your mobile phone about this application? Reply with any limits you want.', 'Tell us what you know about the MSP Industry', 'Emergency contact phone',
    'If you were referred by a recruiter, please provide name and email', 'Describe a GitHub project you are proud of, and what you learned building it over time']) {
    assert.equal(t(label), undefined, label);
  }
});

test('lists: the saved answer, the résumé state, or nothing', () => {
  const c = (label, options) => choiceAnswer(label, options, facts).pick;
  assert.equal(c('State*', ['Not Applicable', 'Alaska', 'Colorado', 'Connecticut']), 'Colorado');
  assert.equal(c('State', ['AK', 'CO', 'CT']), 'CO');
  assert.equal(c('Country', ['Canada', 'United States', 'United States Minor Outlying Islands']), 'United States');
  assert.equal(c('Do you now, or would you in the future, require sponsorship for work authorization?', ['Yes', 'No']), 'No');
  assert.equal(c('Gender', ['Male', 'Female', 'Choose not to disclose']), 'Choose not to disclose');
  assert.equal(c('Veteran Status', ['I am a protected veteran', 'I am not a protected veteran', 'Choose not to disclose']), 'I am not a protected veteran');
  // Egnyte's "Work Authorization" offers two statements, neither a plain yes: left for the candidate.
  const egnyte = choiceAnswer('Work Authorization*', ['I am authorized to work in the country in which this job will be performed',
    'I will require visa sponsorship to work in the country in which this job will be performed'], facts);
  assert.equal(egnyte.pick, null);
  assert.equal(egnyte.wanted, 'yes');
  // Citizenship / visa type, relocation and office questions are not derived.
  assert.equal(c('Work Status*', ['US Citizen', 'Permanent Resident', 'H1 Visa']), null);
  assert.equal(c('Are you currently based in the San Francisco Bay Area and able to work from the office three days per week?', ['Yes', 'No']), null);
  assert.equal(c('Race', ['Asian', 'White', 'Choose not to disclose']), null, 'no saved answer: nothing picked');
  assert.equal(matchOption('yes', ['Yes', 'No']), 'Yes');
  assert.equal(matchOption('asian', ['East Asian', 'South Asian']), null);
});

test("Jobvite's residence step: the one choice that covers the United States, else the candidate's", () => {
  assert.equal(residenceChoice(['All Locations (English)']), 'All Locations (English)');
  assert.equal(residenceChoice(['US / UK / India', 'Poland']), 'US / UK / India');
  assert.equal(residenceChoice(['All Other Locations', 'United States of America (USA) - English', 'Poland (English)', 'Poland (Polish)']), 'United States of America (USA) - English');
  assert.equal(residenceChoice(['United States (English)', 'United States (Spanish)']), null, 'two fit: not ours to pick');
  assert.equal(residenceChoice(['Poland', 'Germany']), null);
  assert.equal(residenceChoice(['Outside the United States', 'Europe']), null);
  assert.equal(residenceChoice([]), null);
});

test("Rippling's location type-ahead: the result in the résumé's state", () => {
  const options = ['Denver, NC, USA', 'Denver, CO, USA', 'Denver City, TX, USA'];
  assert.equal(locationResult(options, 'Denver', 'CO', 'Colorado'), 'Denver, CO, USA');
  assert.equal(locationResult(['Denver, Colorado, United States'], 'Denver', 'CO', 'Colorado'), 'Denver, Colorado, United States');
  assert.equal(locationResult(['Denver, NC, USA'], 'Denver', 'CO', 'Colorado'), null);
  assert.equal(locationResult(options, 'Denver'), null, 'no state known and two Denvers: none');
});

// ---- career sites that send Apply elsewhere (Radancy) ----

test("a career-site job page's Apply link is read; only registered career hosts are", () => {
  const page = `<a href="/search-jobs">Search</a>
    <a class="button job-apply top" data-apply="1" href="https://northwind.wd5.myworkdayjobs.com/Careers/job/Denver-CO/Software-Engineer_R100200/apply?source=a&amp;b=1">Apply Now</a>
    <a href="https://northwind.example/other" class="job-apply bottom">Apply Now</a>`;
  assert.equal(applyLinkIn(page), 'https://northwind.wd5.myworkdayjobs.com/Careers/job/Denver-CO/Software-Engineer_R100200/apply?source=a&b=1');
  assert.equal(applyLinkIn('<a class="job-apply-later" href="https://x.example/">x</a>'), null);
  assert.equal(applyLinkIn(''), null);

  const src = fs.readFileSync(new URL('../src/scrapers/company-registry.ts', import.meta.url), 'utf8');
  const host = src.match(/platform: 'radancy', platformIdentifier: ["']([^"']+)["']/)[1];
  assert.ok(careerSiteJobFor(`https://${host}/job/denver/software-engineer/45483/103996044992`));
  assert.ok(careerSiteJobFor(`https://${host}/en/job/denver/software-engineer/45483/103996044992`));
  assert.equal(careerSiteJobFor(`https://${host}/search-jobs`), null);
  assert.equal(careerSiteJobFor(`http://${host}/job/denver/software-engineer/45483/103996044992`), null);
  assert.equal(careerSiteJobFor('https://evil.example/job/denver/software-engineer/45483/103996044992'), null);
  // A career-site page is never something a jobquest:// link may carry: links get the resolved form.
  assert.equal(autoApplyLink(`https://${host}/job/denver/software-engineer/45483/103996044992`), null);
});

// ---- a Jobvite-shaped page: the residence step, then the form ----

const JOBVITE_PAGE = `<html><body>
  <form name="consentForm" id="consent">
    <label for="jv-country-select">Location of Residence and Language:</label>
    <select id="jv-country-select" required
      onchange="document.getElementById('consent').style.display='none';document.getElementById('apply').style.display='block'">
      <option value="">Select your location of residence and language</option>
      <option value="a1">US / UK / India</option><option value="b2">Poland</option>
    </select>
  </form>
  <form name="scopeData.applyForm" id="apply" style="display:none">
    <div class="jv-form-field"><label for="f1" class="jv-form-field-label">First Name<span class="jv-required-label">*</span></label><input id="f1" name="input-a" type="text" required></div>
    <div class="jv-form-field"><label for="f2" class="jv-form-field-label">Last Name<span class="jv-required-label">*</span></label><input id="f2" name="input-b" type="text" required></div>
    <div class="jv-form-field"><label for="f3" class="jv-form-field-label">Email<span class="jv-required-label">*</span></label><input id="f3" name="input-c" type="text" required></div>
    <div class="jv-form-field"><label for="f4" class="jv-form-field-label">Zip<span class="jv-required-label">*</span></label><input id="f4" name="input-d" type="text" required></div>
    <div class="jv-form-field"><label for="f5" class="jv-form-field-label">State<span class="jv-required-label">*</span></label>
      <select id="f5" name="input-e" required><option value="">Select an option...</option><option value="1">Alaska</option><option value="2">Colorado</option></select></div>
    <div class="jv-form-field"><label for="f6" class="jv-form-field-label">Will you require visa sponsorship?<span class="jv-required-label">*</span></label>
      <select id="f6" name="input-f" required><option value="">Select an option...</option><option value="y">Yes</option><option value="n">No</option></select></div>
    <div class="jv-form-field"><label for="f7" class="jv-form-field-label">Work Status<span class="jv-required-label">*</span></label>
      <select id="f7" name="input-g" required><option value="">Select an option...</option><option value="1">US Citizen</option><option value="2">H1 Visa</option></select></div>
    <div class="jv-form-field"><label class="jv-form-field-label">I agree to the privacy policy</label><label><input type="checkbox" name="input-h" value="1"> I agree</label></div>
    <button type="button" id="send" onclick="window.__sent = true">Send Application</button>
  </form></body></html>`;

test('Jobvite: the residence step is passed, the form filled by label, nothing guessed, never submitted', async () => {
  const page = await (await getBrowser()).newPage();
  try {
    await page.setContent(JOBVITE_PAGE);
    await openJobviteForm(page);
    const r = await fillJobvite(page, applicant, undefined, [], { standard: { workAuthorized: 'yes', sponsorship: 'no' } });
    const got = await page.evaluate(() => Object.fromEntries([...document.querySelectorAll('#apply input[type=text], #apply select')].map((e) => [e.name, e.tagName === 'SELECT' ? e.selectedOptions[0].text : e.value])));
    assert.deepEqual(got, { 'input-a': 'Jordan', 'input-b': 'Ellis', 'input-c': 'jordan@example.com', 'input-d': '', 'input-e': 'Colorado', 'input-f': 'No', 'input-g': 'Select an option...' });
    assert.deepEqual(r.needsYou, ['Zip', 'Work Status']);
    assert.equal(r.failed.length, 0);
    assert.equal(await page.evaluate(() => document.querySelector('input[type=checkbox]').checked), false, 'consent is never ticked');
    assert.equal(await page.evaluate(() => window.__sent === true), false, 'never submits');
  } finally {
    await page.close();
  }
});
