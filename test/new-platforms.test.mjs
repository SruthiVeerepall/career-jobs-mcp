import { test } from 'node:test';
import assert from 'node:assert/strict';
import { workableDate, workableLocations } from '../dist/scrapers/platforms/workable.js';
import { ukgDate, ukgLocations } from '../dist/scrapers/platforms/ukg.js';
import { jobviteCompanyId, jobviteDate, parseJobviteFeed } from '../dist/scrapers/platforms/jobvite.js';
import { bambooDate, bambooLocations } from '../dist/scrapers/platforms/bamboohr.js';
import { adpDate, adpLocations } from '../dist/scrapers/platforms/adp.js';
import { parseTaleoRow, taleoPortal } from '../dist/scrapers/platforms/taleo.js';
import { isUSJob } from '../dist/utils/job-filters.js';

test('ADP: "City, ST, Country" per location', () => {
  const requisition = {
    requisitionLocations: [
      { address: { cityName: 'Phoenix', countrySubdivisionLevel1: { codeValue: 'AZ', longName: 'Arizona' }, country: { codeValue: 'USA', longName: 'United States' } }, nameCode: { longName: 'Phoenix, AZ' } },
      { address: null, nameCode: { longName: 'Remote - US' } },
    ],
  };
  assert.deepEqual(adpLocations(requisition), ['Phoenix, AZ, United States', 'Remote - US']);
  assert.deepEqual(adpLocations({ requisitionLocations: null }), []);
  assert.equal(adpDate('2026-08-26T19:24:00Z'), '2026-08-26T19:24:00.000Z');
  assert.equal(adpDate(null), undefined);
});

test('Taleo: the portal number comes from the search page', () => {
  assert.equal(taleoPortal(`<script>var x = 'jobsearch.ftl?lang=en&portal=101430233';</script>`), '101430233');
  assert.equal(taleoPortal('<input name="portal" id="portal" value="" />'), undefined);
});

test('Taleo: a row is read by its column roles, not by fixed positions', () => {
  // Title, locations, date (the layout seen live).
  assert.deepEqual(
    parseTaleoRow({ jobId: '794592', contestNo: '198266', column: ['Bridge Engineer', '["United States-Colorado-Denver"]', 'Nov 28, 2026'], linkedColumn: 0, locationsColumns: [1] }),
    { id: '794592', contestNo: '198266', title: 'Bridge Engineer', locations: ['Denver, Colorado, United States'], postedDate: '2026-11-28T00:00:00.000Z' },
  );
  // Another employer's order: req number, date, title, two locations.
  assert.deepEqual(
    parseTaleoRow({ jobId: '7', column: ['R-100', '2026-11-05', 'Data Analyst', '["Canada-Ontario-Toronto","United States-Texas-Austin"]'], linkedColumn: 2, locationsColumns: [3] }),
    { id: '7', contestNo: undefined, title: 'Data Analyst', locations: ['Toronto, Ontario, Canada', 'Austin, Texas, United States'], postedDate: '2026-11-05T00:00:00.000Z' },
  );
  // "Multiple Locations" names no place; no date column means no date.
  assert.deepEqual(
    parseTaleoRow({ jobId: '9', column: ['Planner', '["Multiple Locations"]'], linkedColumn: 0, locationsColumns: [1] }),
    { id: '9', contestNo: undefined, title: 'Planner', locations: [], postedDate: undefined },
  );
  assert.equal(parseTaleoRow({ column: ['No id'] }), null);
  assert.equal(parseTaleoRow({ jobId: '1', column: [''] }), null);
  assert.equal(isUSJob(['Denver, Colorado, United States']), true);
});

// Shapes as each platform serves them, with a fictional employer.

test('Workable: locations keep the country, and remote jobs say so', () => {
  assert.deepEqual(workableLocations({ city: 'Denver', state: 'Colorado', country: 'United States' }), ['Denver, Colorado, United States']);
  assert.deepEqual(
    workableLocations({ telecommuting: true, locations: [{ city: 'New York', region: 'New York', country: 'United States' }, { city: '', country: 'France' }] }),
    ['Remote, New York, New York, United States', 'Remote, France'],
  );
  assert.deepEqual(workableLocations({ telecommuting: true }), ['Remote']);
  assert.deepEqual(workableLocations({}), []);
  assert.equal(isUSJob(['Remote, New York, New York, United States']), true);
  assert.equal(isUSJob(['Remote, France']), false);
  assert.equal(workableDate('2026-11-20'), '2026-11-20T00:00:00.000Z');
  assert.equal(workableDate(undefined), undefined);
  assert.equal(workableDate('soon'), undefined);
});

test('UKG: "City, ST, Country" per address, a label when there is no address', () => {
  const opportunity = {
    Locations: [
      { LocalizedDescription: 'Denver GO', Address: { City: 'Denver', State: { Code: 'CO', Name: 'Colorado' }, Country: { Code: 'USA', Name: 'United States' } } },
      { LocalizedDescription: 'Denver GO', Address: { City: 'Denver', State: { Code: 'CO', Name: 'Colorado' }, Country: { Code: 'USA', Name: 'United States' } } },
      { LocalizedDescription: ' Remote - US ', Address: null },
    ],
  };
  assert.deepEqual(ukgLocations(opportunity), ['Denver, CO, United States', 'Remote - US']);
  assert.deepEqual(ukgLocations({ Locations: null }), []);
  assert.equal(isUSJob(['Denver, CO, United States']), true);
  assert.equal(ukgDate('2026-11-25T17:32:49.002Z'), '2026-11-25T17:32:49.002Z');
  assert.equal(ukgDate(null), undefined);
});

test('Jobvite: the company id comes from the careers page, the jobs from the XML feed', () => {
  assert.equal(jobviteCompanyId(`<script>window.jv = { companyEId: 'qAb1CdeF', other: 1 }</script>`), 'qAb1CdeF');
  assert.equal(jobviteCompanyId('<html><title>Jobvite</title></html>'), undefined);

  const feed = `<?xml version="1.0" encoding="UTF-8"?><result>
    <job><id>oAb1Cfw1</id><title>Senior Java Developer &amp; Lead</title><category>Engineering</category>
      <location>Denver, Colorado</location><date>11/19/2026</date>
      <detail-url><![CDATA[http://app.jobvite.com/CompanyJobs/Job.aspx?c=qAb1CdeF&j=oAb1Cfw1]]></detail-url>
      <description>&lt;p&gt;Build &lt;strong&gt;Java&lt;/strong&gt; services.&lt;/p&gt;&lt;p&gt;Spring Boot &amp;amp; AWS.&lt;/p&gt;</description></job>
    <job><id>oZz9Cfw2</id><title>Analyst</title><location></location><date>not a date</date></job>
    <job><title>No id</title></job>
  </result>`;
  assert.deepEqual(parseJobviteFeed(feed), [
    {
      id: 'oAb1Cfw1',
      title: 'Senior Java Developer & Lead',
      location: 'Denver, Colorado',
      category: 'Engineering',
      postedDate: '2026-11-19T00:00:00.000Z',
      description: 'Build Java services. Spring Boot & AWS.',
    },
    { id: 'oZz9Cfw2', title: 'Analyst', location: undefined, category: undefined, postedDate: undefined, description: undefined },
  ]);
});

test('Jobvite: dates are month first, and an impossible date is no date', () => {
  assert.equal(jobviteDate('1/5/2026'), '2026-01-05T00:00:00.000Z');
  assert.equal(jobviteDate('13/05/2026'), undefined);
  assert.equal(jobviteDate('2026-01-05'), undefined);
  assert.equal(jobviteDate(undefined), undefined);
});

test('BambooHR: the country comes from the job detail; locationType 1 is remote', () => {
  assert.deepEqual(bambooLocations({ location: { city: 'Denver', state: 'Colorado', addressCountry: 'United States' } }), ['Denver, Colorado, United States']);
  assert.deepEqual(bambooLocations({ location: { city: 'Denver', state: 'Colorado', addressCountry: 'United States' }, locationType: '1' }), ['Remote, Denver, Colorado, United States']);
  assert.deepEqual(bambooLocations({ isRemote: true, location: null }), ['Remote']);
  assert.deepEqual(bambooLocations({ location: { city: null, state: null } }), []);
  assert.equal(bambooDate('2026-05-07'), '2026-05-07T00:00:00.000Z');
  assert.equal(bambooDate(null), undefined);
});
