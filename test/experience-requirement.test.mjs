import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { requiredYears, yearsBucket, yearsLabel, YEARS_BUCKETS } from '../dist/utils/experience-requirement.js';
import { screenRequirements } from '../dist/utils/requirement-screen.js';
import { toPageJobs } from '../jobs-html.mjs';

const asks = (text, years) => assert.equal(requiredYears(text).years, years, text);

test('plain requirements', () => {
  asks('8+ years of software development experience, with strong hands-on expertise in Java and Spring Boot.', 8);
  asks('Minimum 7 years of software engineering experience on programs of similar scope.', 7);
  asks('At least 6 years of experience building customer-facing web applications.', 6);
  asks('Must have 6 years or more of directly related IT experience.', 6);
  asks("Minimum 4 years' relevant software engineering experience.", 4);
  asks('Requirements • Experience: 10+ Years • Location: Denver, CO', 10);
  asks('Required Experience: 10+ years', 10);
  asks('Total IT experience of 10 to 15 Years.', 10);
  asks('The ideal candidate will bring at least 10 years of software development experience.', 10);
});

test('a range asks for its lower end', () => {
  asks('3-5 years of professional experience in software development.', 3);
  asks('Experience: 3 - 5 years.', 3);
  asks('0-2 years of professional experience in software development.', 0);
  asks('5 to 7 years of web development experience.', 5);
  asks('7–10 years of full-stack development experience.', 7);
  asks('The ideal candidate will have 7&ndash;10 years of full-stack development experience.', 7);
});

test('numbers written as words', () => {
  asks('Five (5) years of experience with Java.', 5);
  asks('Minimum of three to five years of relevant experience.', 3);
  asks('Minimum four years programming and/or systems analysis background required.', 4);
});

test('no "experience" word, still the candidate', () => {
  asks('You have 5+ years building distributed systems.', 5);
  asks('5+ years of Java development (Spring Boot or similar)', 5);
  asks('8+ yrs development in any language, 4 most recent years in JavaScript.', 8);
  asks('3+ years in a similar role.', 3);
  asks('Experience building microservices, APIs, and distributed application platforms (7+ yrs)', 7);
});

test('several numbers: the largest required one', () => {
  asks('10+ years of overall software engineering experience, including 6+ years developing Java enterprise applications.', 10);
  asks("Bachelor's degree with 8 years of experience, or a Master's degree with 6 years of experience.", 8);
  asks('3+ years of experience with Kafka. 5+ years of experience with Java.', 5);
});

test('a substitute for a degree is not the ask', () => {
  asks("Bachelor's degree and 5 years of relevant experience; or 9 years of experience in lieu of a degree.", 5);
  asks("Bachelor's degree and 4 years of experience, 6 years of experience with an associate degree, or 8 years of experience with a high school diploma or GED.", 4);
  asks("Bachelor's degree and minimum 4 years of prior relevant experience. In lieu of a degree, minimum of 8 years of prior related experience.", 4);
  // Only a substitute is stated: the lowest bar on offer.
  asks('High School Diploma or GED and 4 years of relevant experience.', 4);
});

test('a nice-to-have counts only when nothing is required', () => {
  asks('Requirements: 3+ years of experience with Java. Preferred Qualifications: 8+ years of experience in fintech. Benefits: Health cover.', 3);
  asks('What you will do: build APIs. Preferred Qualifications: 8+ years of experience with Java.', 8);
});

test('years that are not experience asked of the candidate', () => {
  asks('For over 20 years, we have been transforming the industry with purpose-built solutions.', null);
  asks('With over 15 years of experience in IT services and consulting, we help organizations use their data.', null);
  asks('As a premier global asset management organization with more than 85 years of experience, we provide investment solutions.', null);
  asks('Applicants must be at least 18 years of age.', null);
  asks("A 4-year degree in Computer Science or a related field.", null);
  asks('Equity (1 year cliff, 4 year vesting period).', null);
  asks('Sabbatical after every 5 years of service for eligible positions.', null);
  asks('Up to three years of experience, with demonstrated ability valued over years served.', null);
  asks('Recent experience within the last 2 years is a must.', null);
  asks('Voted a top place to work for 6 years running!', null);
  asks('Contract (1 year).', null);
  asks(undefined, null);
  asks('', null);
});

test('the sentence is kept as evidence', () => {
  const r = requiredYears('We build payroll software. 8+ years of experience with Java is required. Remote in the US.');
  assert.equal(r.years, 8);
  assert.equal(r.evidence, '8+ years of experience with Java is required.');
});

test('buckets are disjoint and cover every count', () => {
  assert.deepEqual([0, 2, 3, 5, 6, 7, 8, 9, 10, 15].map(yearsBucket), ['0-2', '0-2', '3-5', '3-5', '6-7', '6-7', '8-9', '8-9', '10+', '10+']);
  assert.equal(yearsBucket(null), 'none');
  assert.equal(yearsBucket(undefined), 'none');
  assert.equal(yearsLabel(8), '8+');
  assert.equal(yearsLabel(null), '');
});

test('the page buckets a job the way yearsBucket() does, and has a chip per bucket', () => {
  const html = fs.readFileSync(new URL('../templates/job-quest.html', import.meta.url), 'utf8');
  const fn = html.match(/function yrsBucket\(j\)\{[^\n]*\}/);
  assert.ok(fn, 'yrsBucket() not found in the template');
  const pageBucket = vm.runInNewContext(`(${fn[0].replace('function yrsBucket', 'function')})`);
  for (const y of [null, undefined, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 20]) {
    assert.equal(pageBucket({ yrs: y }), yearsBucket(y), `years ${y}`);
  }
  const chips = [...html.matchAll(/data-yrs="([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(chips, [...YEARS_BUCKETS.map((b) => b.id), 'none']);
});

test('page data carries the years and the sentence', () => {
  const [a, b] = toPageJobs([
    { title: 'Java Developer', company: 'Northwind', yearsRequired: 8, yearsEvidence: '8+ years of experience with Java.', url: 'https://example.com/1' },
    { title: 'Java Developer', company: 'Contoso', yearsRequired: null, url: 'https://example.com/2' },
  ]);
  assert.equal(a.yrs, 8);
  assert.equal(a.yrsWhy, '8+ years of experience with Java.');
  assert.equal(b.yrs, null);
  assert.equal(b.yrsWhy, undefined);
});

test('screenRequirements: accept() turns jobs down without counting them as kept', async () => {
  const text = (n) => `We are hiring a Java developer for our payments platform in Denver. ${n}+ years of experience with Java and Spring Boot is required.`;
  const jobs = [10, 3, 8, 5].map((n, i) => ({
    id: String(i),
    title: 'Java Developer',
    companyName: 'Fabrikam',
    description: text(n),
    descriptionComplete: true,
    applyUrl: `https://example.com/yrs-${i}`,
  }));
  const out = await screenRequirements(jobs, (j) => j, {
    stopAfter: 2,
    accept: (_j, description) => (requiredYears(description).years ?? 0) <= 7,
  });
  assert.deepEqual(out.kept.map((j) => j.id), ['1', '3']);
  assert.deepEqual(out.rejected.map((j) => j.id), ['0', '2']);
});
