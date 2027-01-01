import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderJobsHtml } from '../jobs-html.mjs';

test('Job Quest output is a standalone local HTML document', () => {
  const html = renderJobsHtml([]);
  assert.match(html, /^<!doctype html><html><head>/);
  assert.match(html, /<\/body><\/html>\n$/);
  assert.doesNotMatch(html, /__JOB_DATA__/);
});
