import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseAvatureDetail, parseAvatureList } from '../dist/scrapers/platforms/avature.js';

// Markup as an Avature portal serves it (a fictional employer's host and jobs).
const item = (title, slug, id, place) => `
  <li class="list__item">
    <div class="list__item__text">
      <div class="list__item__text__title">
        <a href="https://northwind.avature.net/en_US/careers/JobDetail/${slug}/${id}?jobId=${id}">${title}</a>
      </div>
      <div class="list__item__text__subtitle"> <span>${place}</span> <span>Ref #${id}</span> </div>
    </div>
    <div class="list__item__actions">
      <a class="button--link" href="https://northwind.avature.net/en_US/careers/ApplicationMethods?jobId=${id}&amp;source=Site">Apply</a>
      <a href="http://twitter.com/intent/tweet?url=https%3A%2F%2Fnorthwind.avature.net%2Fen_US%2Fcareers%2FJobDetail%2F${slug}%2F${id}%3FjobId%3D${id}">Share</a>
    </div>
  </li>`;

const LIST = `<ul class="list list--jobs">
${item('Associate Software Development Engineer', 'Associate-Software-Development-Engineer', 35011, 'United States, Georgia, Atlanta.')}
${item('Analyst, Crew Operations &amp; Planning', 'Analyst-Crew-Operations', 35096, 'United States, Minnesota, Minneapolis.')}
${item('Station Agent', 'Station-Agent', 35200, 'Mexico, Cancun.')}
</ul>`;

test('list page: one job per item, share links ignored, location city first', () => {
  assert.deepEqual(parseAvatureList(LIST), [
    {
      id: '35011',
      title: 'Associate Software Development Engineer',
      url: 'https://northwind.avature.net/en_US/careers/JobDetail/Associate-Software-Development-Engineer/35011?jobId=35011',
      location: 'Atlanta, Georgia, United States',
    },
    {
      id: '35096',
      title: 'Analyst, Crew Operations & Planning',
      url: 'https://northwind.avature.net/en_US/careers/JobDetail/Analyst-Crew-Operations/35096?jobId=35096',
      location: 'Minneapolis, Minnesota, United States',
    },
    {
      id: '35200',
      title: 'Station Agent',
      url: 'https://northwind.avature.net/en_US/careers/JobDetail/Station-Agent/35200?jobId=35200',
      location: 'Cancun, Mexico',
    },
  ]);
});

test('list page with no jobs, or an empty body from the browser check, yields nothing', () => {
  assert.deepEqual(parseAvatureList('<ul class="list list--jobs"></ul>'), []);
  assert.deepEqual(parseAvatureList(''), []);
});

test('job page: the posting date and description come from the JSON-LD JobPosting', () => {
  const page = `<html><head>
    <script type="application/ld+json">{"@context":"http://schema.org","@type":"Organization","name":"Northwind"}</script>
    <script type="application/ld+json">
      {"@context":"http://schema.org","@type":"JobPosting","title":"Associate Software Development Engineer",
       "datePosted":"2026-11-25","description":"\\u003Cp\\u003EBuild \\u003Cstrong\\u003EJava\\u003C/strong\\u003E services.\\u003C/p\\u003E\\u003Cp\\u003ESpring Boot &amp; AWS.\\u003C/p\\u003E"}
    </script></head><body></body></html>`;
  assert.deepEqual(parseAvatureDetail(page), {
    postedDate: '2026-11-25T00:00:00.000Z',
    description: 'Build Java services. Spring Boot & AWS.',
  });
});

test('job page without a usable posting date keeps no date (never a guessed one)', () => {
  assert.deepEqual(parseAvatureDetail(''), {});
  assert.deepEqual(parseAvatureDetail('<script type="application/ld+json">{not json</script>'), {});
  const noDate = '<script type="application/ld+json">{"@type":"JobPosting","datePosted":"soon","description":"Fly."}</script>';
  assert.deepEqual(parseAvatureDetail(noDate), { postedDate: undefined, description: 'Fly.' });
});

// The other list theme, served by portals on the employer's own host.
const article = (title, slug, id, place, posted) => `
  <article class="article article--result" id="article--1">
    <div class="article__header"><div class="article__header__text">
      <h3 class="article__header__text__title title title--07">
        <a class="link" href="https://careers.northwind.example/en_US/jobs/JobDetail/${slug}/${id}"> ${title} </a>
      </h3>
      <div class="article__header__text__subtitle">
        <span class="list-item-location">${place}</span> <span class="separator" aria-hidden="true">&nbsp;&#8226;&nbsp;</span>
        <span class="list-item-ref">Job ID: ${id}</span> <span class="separator" aria-hidden="true">&nbsp;&#8226;&nbsp;</span>
        <span class="list-item-posted">${posted}</span>
      </div>
    </div></div>
    <div class="article__footer">
      <a class="button button--apply" href="https://careers.northwind.example/en_US/jobs/JobDetail/${slug}/${id}"> Apply </a>
    </div>
  </article>`;

test('article-theme list page: location kept as written, posting date read from the list', () => {
  const html = article('Software Engineer', 'Software-Engineer', 20146, 'Denver, CO, United States', '09-Jul-2026')
    + article('Claims Analyst', 'Claims-Analyst', 20202, 'Tokyo, Japan', 'Recently');
  assert.deepEqual(parseAvatureList(html), [
    {
      id: '20146',
      title: 'Software Engineer',
      url: 'https://careers.northwind.example/en_US/jobs/JobDetail/Software-Engineer/20146',
      location: 'Denver, CO, United States',
      postedDate: '2026-07-09T00:00:00.000Z',
    },
    {
      id: '20202',
      title: 'Claims Analyst',
      url: 'https://careers.northwind.example/en_US/jobs/JobDetail/Claims-Analyst/20202',
      location: 'Tokyo, Japan',
    },
  ]);
});
