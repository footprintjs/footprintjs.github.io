/* What must stay true of the finished page. Run it with:  npm test */
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { FILES, nameOf } from '../pictures/today.ts';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = (path) => readFileSync(root + path, 'utf8');
const MADE = ['index.html', 'home.css', 'board.css', 'home.js', 'llms.txt', 'story/index.html', 'assets/pictures/play.js', 'assets/pictures/track.js', 'assets/place.js', 'library.css', 'footprint-blueprint/index.html', 'smallbusiness-footprint/index.html'];
const LIBRARIES = ['footprint-blueprint/index.html', 'smallbusiness-footprint/index.html'];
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

test('the whiteboard, the code and the chart of the library have the same steps', () => {
  const { boxes, ways, ran } = JSON.parse(read('record/refund.json'));
  const code = read('record/refund.mjs');
  const run = html.match(/<figure class="run"[\s\S]*?<\/figure>/)[0];
  assert.equal(Object.keys(boxes).length, 6);
  // each step has one line of code in the picture, and that line is in the code that ran
  const calls = [...run.matchAll(/<g class="call"[\s\S]*?<text y="4">([\s\S]*?)<\/text>/g)].map(([, call]) => call.replace(/<\/?tspan>/g, ''));
  assert.deepEqual(calls.length, 6);
  for (const [i, name] of Object.values(boxes).entries()) assert.ok(calls[i].includes(`'${name}'`), name);
  for (const call of calls) assert.ok(code.includes(call.replace(', …)', '')), call);
  // an arrow for each way from one step to the next, and the run went along them
  assert.equal(run.match(/class="ink way-ink"/g).length, ways.length * 2);
  for (const [i, step] of ran.entries()) if (i) assert.ok(ways.some(([from, to]) => from === ran[i - 1] && to === step), `${ran[i - 1]} → ${step}`);
  // the page does not say that a drawing becomes code by itself
  assert.ok(words(html).includes('A whiteboard does not become code by itself.'));
});

test('the steps go into files and logs, and what is drawn there claims no more than the run', () => {
  const { boxes, ran, state } = JSON.parse(read('record/refund.json'));
  const run = html.match(/<figure class="run"[\s\S]*?<\/figure>/)[0];
  // every step of the board is in one file, and in no other
  const inFiles = FILES.flatMap(({ steps }) => steps);
  assert.deepEqual([...inFiles].sort(), Object.keys(boxes).sort());
  for (const name of Object.values(boxes)) assert.equal(run.split(`>${nameOf(name)}<`).length, 2, name);
  // its log has what ran, but not the reason, and nothing of the step that did not run
  const log = [...run.matchAll(/<g class="slip says[^"]*"[\s\S]*?<text y="4">([^<]+)<\/text>/g)].map(([, text]) => text);
  assert.ok(log.includes(`order ${state.order}`) && log.includes(`${state.points} points`) && log.includes(state.answer));
  assert.ok(!ran.includes('pay') && !log.some((text) => /paid|30|days/.test(text)), log.join());
  // the page says that this part is drawn
  assert.ok(words(html).includes('is a drawn example of how it often goes'));
});

test('a heading from the marker can still be read by a program, and says the same', () => {
  const headings = [...html.matchAll(/<(h[123]|b)[^>]* data-draws><span class="read">([^<]+)<\/span><span class="hand" aria-hidden="true">([\s\S]*?)<\/span>\s*<\/\1>/g)];
  assert.ok(headings.length >= 18, String(headings.length));
  for (const [, , text, drawn] of headings) assert.equal(drawn.split('<svg').length - 1, text.trim().split(/\s+/).length, text);
  assert.doesNotMatch(html, /data-hand/);
});

test('the page does not ask anybody to give up their pattern', () => {
  const said = words(html);
  assert.ok(said.includes('You can use both.'));
  assert.ok(said.includes('Keep your controllers and your views.'));
});

test('every link inside the site leads somewhere', () => {
  for (const [page, own] of ['index.html', 'story/index.html', ...LIBRARIES].map((path) => [path, read(path)])) {
    for (const [, url] of own.matchAll(/(?:href|src)="([^"]+)"/g)) {
      if (/^(https?:|data:|mailto:)/.test(url)) continue;
      const [path, id] = url.split('#');
      if (path) assert.ok(existsSync(root + path + (path.endsWith('/') ? 'index.html' : '')), `${page}: ${url}`);
      if (id && !path) assert.ok(own.includes(`id="${id}"`), `${page}: ${url}`);
    }
  }
});

test('every link to a file of this repository leads to a file that is there', () => {
  const own = ['index.html', ...LIBRARIES].flatMap((path) => [...read(path).matchAll(/https:\/\/github\.com\/footprintjs\/footprintjs\.github\.io\/(?:blob|tree)\/main\/([^"#]+)/g)].map(([, file]) => file));
  assert.ok(own.length > 4);
  for (const file of own) assert.ok(existsSync(root + file), file);
});

test('the page says how its runs were made', () => {
  const said = words(html);
  assert.equal(said.split('a script pressed the buttons').length, 3);
  assert.ok(said.includes('Somebody at another computer leaves a trail of their own.'));
});

test('a reader can move every box of code with the keys, and its name says what is in it', () => {
  const boxes = [...html.matchAll(/<pre class="lines[^"]*"([^>]*)>/g)].map(([, says]) => says);
  assert.ok(boxes.length > 3);
  for (const says of boxes) assert.match(says, / tabindex="0" aria-label="[^"]+"/);
});

test('each library is on the page once, with a link', () => {
  for (const { id } of data.nodes) assert.equal(html.split(`id="card-${id}"`).length, 2, id);
  for (const { id, links } of data.nodes) assert.ok(links?.length, id);
});

test('no id is used twice', () => {
  for (const page of ['index.html', ...LIBRARIES]) {
    const ids = [...read(page).matchAll(/\sid="([^"]+)"/g)].map(([, id]) => id);
    assert.deepEqual(ids.filter((id, i) => ids.indexOf(id) !== i), [], page);
  }
});

test('the pages of Blueprint and Smallbusiness tell what was recorded', () => {
  const [plan, shop, stuck, kinds] = ['plan', 'shop', 'stuck', 'words'].map((name) => JSON.parse(read(`record/business/${name}.json`)));
  const [blueprint, business] = LIBRARIES.map((page) => words(read(page)));
  for (const { saysVisit, name } of plan.first) for (const word of [name, saysVisit]) assert.ok(blueprint.includes(word), word);
  for (const { status, errorCode } of plan.asked) assert.ok(blueprint.includes(errorCode ?? status), errorCode ?? status);
  for (const { state, refused } of shop.told) assert.ok(business.includes(state ?? refused.code), state ?? refused.code);
  // paid once, although it was pressed again: the one claim of that page
  assert.equal(shop.told.filter(({ what }) => /pay(s)? back/.test(what)).length, 3);
  assert.deepEqual([shop.bank.toldToPay, shop.bank.paidOut], [1, shop.order.price]);
  assert.ok(business.includes('The bank was told to pay: 1 time'));
  // the way back leaves out what had nothing to do with it, and the yes of the owner counts once
  assert.deepEqual(Object.values(stuck.back.nodes).map(({ stageId }) => stageId), ['stuck', 'can-go', 'price', 'order']);
  assert.ok(stuck.ran.includes('paid'));
  assert.equal(stuck.secondCarrierAsked, 1);
  for (const { outcome } of stuck.answers) assert.ok(business.includes(outcome), outcome);
  for (const text of [stuck.asked.says, stuck.asked.asks]) assert.ok(business.includes(text), text);
  // the story is told on the page itself, and it says which part of it nobody recorded
  assert.doesNotMatch(read(LIBRARIES[1]), /youtu\.?be/);
  assert.ok(business.includes('are a drawn example'));
  // a card stands for a recorded answer, and nothing else does
  const cards = (page) => [...read(page).matchAll(/<div class="card"[\s\S]*?<code>([^<]+)<\/code>/g)].map(([, word]) => word);
  assert.deepEqual(cards(LIBRARIES[0]), plan.asked.map(({ status, errorCode }) => errorCode ?? status));
  assert.deepEqual(cards(LIBRARIES[1]), [`prices: ${stuck.prices}`, stuck.status, stuck.asked.finding, stuck.answers[1].outcome, stuck.answers[2].outcome, ...shop.told.map(({ state, refused }) => state ?? refused.code)]);
  for (const { name, says } of kinds.shops) for (const word of [name, ...Object.values(says)]) assert.ok(business.includes(word), word);
});

test('the words claim no saving and use none of our inner words', () => {
  for (const text of [words(html), read('llms.txt'), ...LIBRARIES.map((page) => words(read(page)))]) {
    assert.doesNotMatch(text, /north star|stitch/i);
    assert.doesNotMatch(text, /\b(\d+ ?%|\d+x) (less|fewer|cheaper|faster)|saves (tokens|time|money)(?! *[,o])/i);
  }
});

test('each film has its first picture and its subtitles, and is small enough for a phone', () => {
  const files = readdirSync(root + 'films').filter((file) => file !== 'README.md' && !file.startsWith('.'));
  const names = [...new Set(files.map((file) => file.split('.')[0]))];
  assert.deepEqual(files.sort(), names.flatMap((name) => ['jpg', 'mp4', 'vtt'].map((kind) => `${name}.${kind}`)).sort());
  for (const name of names) {
    assert.ok(statSync(`${root}films/${name}.mp4`).size < 5e6, `${name}.mp4 is more than 5 MB`);
    assert.match(read(`films/${name}.vtt`), /^WEBVTT\n\n\d\d:/, `${name}.vtt`);
  }
});
