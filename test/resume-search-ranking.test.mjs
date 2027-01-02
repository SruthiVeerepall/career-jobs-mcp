import { test } from 'node:test';
import assert from 'node:assert/strict';
import { defaultCompanySlugs, rankByResumeMatch } from '../dist/resume/search.js';
import { renderSearchResult } from '../dist/resume/render.js';
import { searchJobsForResumeSchema } from '../dist/tools/search-jobs-for-resume.js';

const match = (overrides) => ({
  title: 'Software Engineer',
  company: 'Northwind',
  source: 'company-site',
  locations: 'Denver, CO',
  postedDate: 'Jan 1',
  applyUrl: 'https://example.test/job',
  score: 10,
  matchPercent: 80,
  level: 'mid',
  family: 'generic-swe',
  matchedSkills: [],
  ...overrides,
});

test('the default resume sweep includes every registered source, including Oracle Cloud', () => {
  const slugs = defaultCompanySlugs();
  assert.ok(slugs.includes('jpmorgan'));
  assert.ok(slugs.includes('bny'));
  assert.ok(slugs.includes('oracle'));
});

test('resume results rank by JD match within company and board groups', () => {
  const rows = [
    match({ company: 'Keyword title', score: 90, jdMatchPercent: 40 }),
    match({ company: 'Best company JD', score: 5, jdMatchPercent: 95 }),
    match({ company: 'Best board JD', source: 'job-board', jdMatchPercent: 100 }),
  ];

  assert.deepEqual(
    rankByResumeMatch(rows).map((row) => row.company),
    ['Best company JD', 'Keyword title', 'Best board JD'],
  );
});

test('the Markdown Match column displays the full JD score', () => {
  const result = {
    profile: {
      yearsOfExperience: 3,
      yearsSource: 'experience',
      families: ['generic-swe'],
      minLevel: 'entry',
      maxLevel: 'senior',
      resumeTitles: [],
      searchTerms: ['Software Engineer'],
      skills: [],
      country: 'US',
      notes: [],
      matchThreshold: 5,
      minLevelRank: 0,
      maxLevelRank: 3,
    },
    matches: [match({ matchPercent: 90, jdMatchPercent: 42 })],
    stats: {
      rawJobs: 1,
      matched: 1,
      droppedByProfile: 0,
      droppedByLocation: 0,
      droppedByDate: 0,
      droppedUndated: 0,
      duplicates: 0,
      droppedByRequirement: 0,
      requirementUnverified: 0,
      droppedByYears: 0,
    },
    meta: {
      resumeSource: 'text',
      resumeFormat: 'txt',
      windowDays: 3,
      companiesSearched: 1,
      elapsedSeconds: 1,
      failedCompanies: [],
      failedBoards: [],
      requirementExcluded: [],
    },
  };

  const markdown = renderSearchResult(result);
  assert.match(markdown, /\| 42% \|/);
  assert.doesNotMatch(markdown, /\| 90% \|/);
});

test('the resume MCP tool exposes force refresh', () => {
  assert.equal(searchJobsForResumeSchema.forceRefresh.parse(true), true);
});
