// Re-emit registry entries with the user-supplied careerUrl (not the redirect target),
// then splice them into src/scrapers/company-registry.ts before the job-board section.
// Handles every platform discovery can verify (discover-shared.mjs), not only the API ones.
import { promises as fs } from 'node:fs';
import { API_PLATFORMS, SCRAPED_PLATFORMS, registeredBoards } from './discover-shared.mjs';

const inputFile = process.argv[2] || 'companies-input.txt';
const outBase = inputFile.replace(/\.txt$/, '');
const data = JSON.parse(await fs.readFile(`discovered-${outBase}.json`, 'utf8'));
const inputs = (await fs.readFile(inputFile, 'utf8'))
  .split('\n').map(l => l.trim()).filter(Boolean)
  .map(l => l.split('|'))
  .reduce((acc, [n, u]) => { acc[n.trim()] = u.trim(); return acc; }, {});

const regPath = 'src/scrapers/company-registry.ts';
let src = await fs.readFile(regPath, 'utf8');

// Existing slugs and boards — read live from the registry to avoid drift.
const EXISTING = new Set();
for (const m of src.matchAll(/slug:\s*['"]([^'"]+)['"]/g)) EXISTING.add(m[1]);
const BOARDS = registeredBoards(src);

function slugify(name) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

const PLATFORMS = [...API_PLATFORMS, ...SCRAPED_PLATFORMS];
const byPlat = Object.fromEntries(PLATFORMS.map((p) => [p, []]));
const skipped = [];
for (const r of data.verified) {
  const slug = slugify(r.name);
  const board = `${r.platform}|${String(r.identifier).toLowerCase()}`;
  if (!byPlat[r.platform]) { skipped.push(`${r.name}: no scraper for "${r.platform}"`); continue; }
  if (EXISTING.has(slug)) { skipped.push(`${r.name}: slug "${slug}" already registered`); continue; }
  // One board, one entry: the same board under a second name (an acquirer, a brand)
  // would list every job twice.
  if (BOARDS.has(board)) { skipped.push(`${r.name}: board ${board} already registered`); continue; }
  EXISTING.add(slug);
  BOARDS.add(board);
  const orig = inputs[r.name] || r.url;
  byPlat[r.platform].push({ name: r.name, slug, careerUrl: orig, platform: r.platform, platformIdentifier: r.identifier });
}

const fmt = (e) => `  { name: ${JSON.stringify(e.name)}, slug: '${e.slug}', careerUrl: ${JSON.stringify(e.careerUrl)}, platform: '${e.platform}', platformIdentifier: ${JSON.stringify(e.platformIdentifier)} },`;

const used = PLATFORMS.filter((p) => byPlat[p].length > 0);
const total = used.reduce((n, p) => n + byPlat[p].length, 0);
for (const s of skipped) console.log(`  skipped ${s}`);
if (total === 0) {
  console.log('Nothing to insert.');
  process.exit(0);
}

const block = [
  `\n  // ── Auto-discovered (${new Date().toISOString().slice(0, 10)}; verified against the live board) ─────`,
  ...used.flatMap((p) => [`  // ── ${p} ──`, ...byPlat[p].map(fmt)]),
].join('\n');

// Company entries go above the cross-company job-board sources, which must stay
// last in the array.
const marker = '  // Job-board sources (2026-07-17) — cross-company boards; each returns direct apply';
if (!src.includes(marker)) throw new Error('marker not found in registry');
src = src.replace(marker, block + '\n\n' + marker);
await fs.writeFile(regPath, src);

console.log(`Inserted ${total} new entries into ${regPath}`);
console.log('  ' + used.map((p) => `${p}=${byPlat[p].length}`).join('  '));
// discover-shared.mjs loads the compiled registry; nothing else to wait for.
process.exit(0);
