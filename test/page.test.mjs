/* What must stay true of the finished page. Run it with:  npm test */
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = (path) => readFileSync(root + path, 'utf8');
const MADE = ['index.html', 'home.css', 'home.js', 'llms.txt', 'story/index.html', 'assets/pictures/play.js', 'assets/pictures/track.js'];
const data = JSON.parse(read('ecosystem-views.json'));
const html = read('index.html');
/** What a reader sees: no scripts, no styles, no marks. */
const words = (page) => page.replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');

test('the finished files are what the build makes from their sources', () => {
  const before = MADE.map(read);
  execFileSync(process.execPath, ['--no-warnings', 'scripts/build.mjs'], { cwd: root });
  const made = MADE.map(read);
  // the test repairs nothing: what was out of date stays so until somebody builds it
  MADE.forEach((path, i) => { if (made[i] !== before[i]) writeFileSync(root + path, before[i]); });
  MADE.forEach((path, i) => assert.equal(made[i], before[i], `${path} is out of date: run "npm run build"`));
});

test('the run on the page is the recorded run', () => {
  const kept = JSON.parse(read('record/refund.json'));
  assert.ok(html.includes(kept.says.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')));
  assert.deepEqual(kept.behindTheAnswer.includes('points'), false);
  assert.deepEqual(kept.ran.includes('points'), true);
  assert.ok(words(html).includes(`${kept.state.daysAgo} days ago`));
});

test('every link inside the site leads somewhere', () => {
  for (const [page, own] of [['index.html', html], ['story/index.html', read('story/index.html')]]) {
    for (const [, url] of own.matchAll(/(?:href|src)="([^"]+)"/g)) {
      if (/^(https?:|data:|mailto:)/.test(url)) continue;
      const [path, id] = url.split('#');
      if (path) assert.ok(existsSync(root + path + (path.endsWith('/') ? 'index.html' : '')), `${page}: ${url}`);
      if (id && !path) assert.ok(own.includes(`id="${id}"`), `${page}: ${url}`);
    }
  }
});

test('each library is on the page once, with a link', () => {
  for (const { id } of data.nodes) assert.equal(html.split(`id="card-${id}"`).length, 2, id);
  for (const { id, links } of data.nodes) assert.ok(links?.length, id);
});

test('no id is used twice', () => {
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(([, id]) => id);
  assert.deepEqual(ids.filter((id, i) => ids.indexOf(id) !== i), []);
});

test('the words claim no saving and use none of our inner words', () => {
  for (const text of [words(html), read('llms.txt')]) {
    assert.doesNotMatch(text, /north star|stitch/i);
    assert.doesNotMatch(text, /\b(\d+ ?%|\d+x) (less|fewer|cheaper|faster)|saves (tokens|time|money)(?! *[,o])/i);
  }
});
