import { test } from 'node:test';
import assert from 'node:assert/strict';
import { detectScraped, hostPlatformSignals, registeredBoards } from '../discover-shared.mjs';

test('Eightfold: host and domain from the jobs API call', () => {
  assert.deepEqual(
    detectScraped('https://northwind.eightfold.ai/api/apply/v2/jobs?domain=northwind.com&start=0&num=10'),
    { platform: 'eightfold', identifier: 'northwind.eightfold.ai|northwind.com' },
  );
  // A company-hosted portal answers on its own host.
  assert.deepEqual(
    detectScraped('https://careers.contoso.com/api/pcsx/search?domain=contoso.com&query='),
    { platform: 'eightfold', identifier: 'careers.contoso.com|contoso.com' },
  );
  // A "domain" parameter on an unrelated site is not Eightfold.
  assert.equal(detectScraped('https://www.contoso.com/track?domain=contoso.com'), null);
});

test('Oracle Recruiting: host and site from the page URL or the REST finder', () => {
  assert.deepEqual(
    detectScraped('https://abcd.fa.us2.oraclecloud.com/hcmUI/CandidateExperience/en/sites/CX_1001/jobs'),
    { platform: 'oracle-orc', identifier: 'abcd.fa.us2.oraclecloud.com|CX_1001' },
  );
  assert.deepEqual(
    detectScraped('https://abcd.fa.us2.oraclecloud.com/hcmRestApi/resources/latest/recruitingCEJobRequisitions?onlyData=true&finder=findReqs;siteNumber=CX_1,limit=25'),
    { platform: 'oracle-orc', identifier: 'abcd.fa.us2.oraclecloud.com|CX_1' },
  );
  assert.equal(detectScraped('https://abcd.fa.us2.oraclecloud.com/hcmUI/images/logo.png'), null);
});

test('iCIMS: tenant from careers-{tenant}, full host for other portals, never the CDN or staff portals', () => {
  assert.deepEqual(detectScraped('https://careers-northwind.icims.com/jobs/search?ss=1'), { platform: 'icims', identifier: 'northwind' });
  assert.deepEqual(detectScraped('https://careers-northwind.icims.com/'), { platform: 'icims', identifier: 'northwind' });
  assert.deepEqual(
    detectScraped('https://externalportal-northwind.icims.com/jobs/login'),
    { platform: 'icims', identifier: 'externalportal-northwind.icims.com' },
  );
  for (const url of [
    'https://cdn13.icims.com/icims-translations/latest/locales/en-US/acs.json',
    'https://employee-northwind.icims.com/jobs/login',
    'https://onboarding-northwind.icims.com/',
    'https://www.icims.com/legal/privacy-notice-website',
    'https://northwind.icims.com/icims2/servlet',
  ]) assert.equal(detectScraped(url), null, url);
});

test('Avature: host and portal path', () => {
  assert.deepEqual(
    detectScraped('https://northwind.avature.net/en_US/careers/SearchJobs/?jobOffset=10'),
    { platform: 'avature', identifier: 'northwind.avature.net|en_US/careers' },
  );
  assert.deepEqual(
    detectScraped('https://northwind.avature.net/careers/JobDetail/Engineer/12'),
    { platform: 'avature', identifier: 'northwind.avature.net|careers' },
  );
  assert.equal(detectScraped('https://northwind.avature.net/talentcommunities'), null);
});

test('UKG Pro: host, tenant and board id from the board URL', () => {
  assert.deepEqual(
    detectScraped('https://recruiting2.ultipro.com/NOR1000NWIND/JobBoard/1EFCF859-1b48-4a31-b014-ef62bdcab988/?q=&o=postedDateDesc'),
    { platform: 'ukg', identifier: 'recruiting2.ultipro.com|NOR1000NWIND|1efcf859-1b48-4a31-b014-ef62bdcab988' },
  );
  assert.equal(detectScraped('https://recruiting2.ultipro.com/NOR1000NWIND/JobBoard'), null);
});

test('Workable: the account from a company page or its API call, never the job board', () => {
  assert.deepEqual(detectScraped('https://apply.workable.com/northwind/'), { platform: 'workable', identifier: 'northwind' });
  assert.deepEqual(detectScraped('https://apply.workable.com/northwind/j/81B46579FE'), { platform: 'workable', identifier: 'northwind' });
  assert.deepEqual(detectScraped('https://apply.workable.com/api/v3/accounts/northwind/jobs'), { platform: 'workable', identifier: 'northwind' });
  assert.equal(detectScraped('https://apply.workable.com/j/81B46579FE'), null);
  assert.equal(detectScraped('https://jobs.workable.com/view/abc'), null);
});

test('Jobvite and BambooHR: the company slug', () => {
  assert.deepEqual(detectScraped('https://jobs.jobvite.com/northwind/jobs'), { platform: 'jobvite', identifier: 'northwind' });
  assert.deepEqual(detectScraped('https://jobs.jobvite.com/careers/northwind/job/oAb1'), { platform: 'jobvite', identifier: 'northwind' });
  assert.equal(detectScraped('https://jobs.jobvite.com/__assets__/app.js'), null);
  assert.deepEqual(detectScraped('https://northwind.bamboohr.com/careers'), { platform: 'bamboohr', identifier: 'northwind' });
  assert.deepEqual(detectScraped('https://northwind.bamboohr.com/careers/42'), { platform: 'bamboohr', identifier: 'northwind' });
  assert.equal(detectScraped('https://www.bamboohr.com/careers'), null);
  assert.equal(detectScraped('https://northwind.bamboohr.com/login.php'), null);
});

test('ADP Recruiting and Taleo: the career site and the career section', () => {
  assert.deepEqual(detectScraped('https://myjobs.adp.com/northwindexternal/cx/job-listing'), { platform: 'adp', identifier: 'northwindexternal' });
  assert.deepEqual(detectScraped('https://myjobs.adp.com/public/staffing/v1/career-site/northwindexternal'), { platform: 'adp', identifier: 'northwindexternal' });
  assert.equal(detectScraped('https://myjobs.adp.com/cx/staffing/v2/job-applicant'), null);
  assert.deepEqual(detectScraped('https://northwind.taleo.net/careersection/ex/jobsearch.ftl?lang=en'), { platform: 'taleo', identifier: 'northwind.taleo.net|ex' });
  assert.deepEqual(detectScraped('https://northwind.taleo.net/careersection/2/jobdetail.ftl?job=123'), { platform: 'taleo', identifier: 'northwind.taleo.net|2' });
  assert.equal(detectScraped('https://northwind.taleo.net/careersection/rest/jobboard/searchjobs?lang=en'), null);
  assert.equal(detectScraped('https://northwind.tbe.taleo.net/careersection/ex/jobsearch.ftl'), null);
});

test('unrelated and malformed URLs are nothing', () => {
  assert.equal(detectScraped('https://boards.greenhouse.io/northwind'), null);
  assert.equal(detectScraped('not a url'), null);
});

test('vendors that are identified by the career site\'s own host', () => {
  assert.deepEqual(hostPlatformSignals('https://cdn.phenompeople.com/CareerConnectResources/prod/x.js'), ['phenom']);
  assert.deepEqual(hostPlatformSignals('https://rmkcdn.successfactors.com/a.css'), ['successfactors']);
  assert.deepEqual(hostPlatformSignals('<script src="https://tbcdn.talentbrew.com/x.js">'), ['radancy']);
  assert.deepEqual(hostPlatformSignals('https://cdn13.icims.com/x.json'), ['icims-jra']);
  assert.deepEqual(hostPlatformSignals('https://www.northwind.com/careers'), []);
});

test('registered boards are read from the registry source, case-insensitively', () => {
  const src = `
  { name: "Northwind", slug: 'northwind', careerUrl: "https://x", platform: 'workday', platformIdentifier: "Northwind|wd1|External" },
  { name: 'Contoso', slug: 'contoso', careerUrl: 'https://y', platform: 'phenom', platformIdentifier: 'jobs.contoso.com' },
  { name: 'LinkedIn', slug: 'linkedin', careerUrl: 'https://z', platform: 'linkedin' },`;
  assert.deepEqual([...registeredBoards(src)].sort(), ['phenom|jobs.contoso.com', 'workday|northwind|wd1|external']);
});
