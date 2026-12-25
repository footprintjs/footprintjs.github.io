#!/usr/bin/env node
/* Puts the front page together, so that what a visitor and a crawler get is one finished file:

     index.html, home.css, home.js   the front page, from page/ and the pictures in pictures/
     story/index.html                its library list, from ecosystem-views.json
     llms.txt                        the same facts for AI readers

   Run it after a change:   node scripts/build.mjs   (Node 24, nothing to install) */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import { colours, Sheet } from '../pictures/kit/frames.ts';
import { SHARED } from '../pictures/kit/iso.ts';
import { Track } from '../pictures/kit/track.ts';
import { universe } from '../pictures/universe.ts';
import { TILES } from '../pictures/tiles.ts';
import { faqOf, structured, esc, linksOf } from './facts.mjs';
import { writeStory } from './story.mjs';
import { writeLlms } from './llms.mjs';

const at = (path) => new URL('../' + path, import.meta.url);
const read = (path) => readFileSync(at(path), 'utf8');
const data = JSON.parse(read('ecosystem-views.json'));
const page = read('page/home.html');

/* a picture and what the player needs to move it */
const drawn = (sheet, picture, seen) => drawnAs(picture.at(sheet.still), picture, seen);
const drawnAs = (inner, picture, seen) => {
  const box = `0 0 ${picture.size.join(' ')}`;
  return `<div class="view"><svg class="ground" viewBox="${box}" aria-hidden="true">${picture.ground}</svg><svg viewBox="${box}" role="img" aria-label="${esc(seen)}">${inner}</svg></div>`;
};
const frames = (sheet) => `<script type="application/json" data-frames>${sheet.data}</script>`;

/* ── the run at the top ── */
const told = universe();
const runSheet = told.sheet;
const TURNS = [
  ['Logs are a pile.', 'Many lines, and often nothing says which belong together.'],
  ['A flow gives each line its place.', 'You decide the steps. The run leaves footprints on them.'],
  ['Ask why, and walk back.', 'Only the steps behind the answer light up. The points played no part.'],
  ['One pattern. A family around it.', 'These libraries build on the flow, or read what it leaves.'],
];
const turns = TURNS.map(([title, text], i) => {
  const from = told.turns[i];
  const to = told.turns[i + 1] ?? told.picture.seconds - 0.8;
  const bar = runSheet.add(new Track({ sx: 0 }).to(from, to - from, { sx: 1 }, 'even').to(told.picture.seconds - 0.3, 0.3, { o: 0 }));
  // on a phone only the words of this moment stand under the picture; home.css has the rule
  const words = new Track({ o: i ? 0 : 1 });
  if (i) words.to(from, 0.3, { o: 1 });
  if (told.turns[i + 1]) words.to(to - 0.05, 0.25, { o: 0 });
  const say = runSheet.add(words);
  return `<li><i data-m="${bar['data-m']}" style="${bar.style}" aria-hidden="true"></i><div class="say" data-m="${say['data-m']}" style="${say.style}"><b>${esc(title)}</b><span>${esc(text)}</span></div></li>`;
}).join('');
const run = `<figure class="run" data-picture style="${colours(told.picture)}">
            <div class="picture">${drawnAs(told.drawn, told.picture, 'Loose lines of a log become a flow of six steps. A refund is asked for. The order is 45 days old, the limit is 30, and the answer is: no refund. A person asks why. The steps behind the answer light up in green: say no, in time, find order, refund asked. Count points stays dark. Then the flow becomes small and is the middle, and the libraries go around it.')}</div>
            <button type="button" class="play" data-play-pictures hidden><i aria-hidden="true"></i><span>Pause the pictures</span></button>
            <ol class="turns">${turns}</ol>
            <details class="says"><summary>This is a real run. See what the library prints.</summary><pre tabindex="0">${esc(told.says)}</pre><p>The lines with ⚠ say that a step also used something from outside the record, so the way back may be incomplete there. The table with the orders is outside too, and the library does not notice that. <a href="https://github.com/footprintjs/footprintjs.github.io/blob/main/record/refund.mjs">The code of this run</a></p></details>
            ${frames(runSheet)}
          </figure>`;

/* ── the tiles ── */
const tiles = JSON.parse(read('page/tiles.json')).map((tile) => {
  const { picture, still } = TILES[tile.id]();
  const sheet = new Sheet(picture, still);
  const { world } = picture;
  return `            <article class="tile" data-picture style="${colours(picture)};background:radial-gradient(90% 60% at 50% 26%,${world.near},transparent),${world.far}">
              <div class="picture">${drawn(sheet, picture, tile.seen)}</div>
              <div class="tile-words"><span class="you">${esc(tile.you)}</span><h3>${esc(tile.title)}</h3><p>${esc(tile.text)}</p><span class="to"><a href="${tile.href}">${esc(tile.name)}</a>${tile.second ? `<a href="${tile.second.href}">${esc(tile.second.name)}</a>` : ''}</span></div>
              ${frames(sheet)}
            </article>`;
}).join('\n');

/* ── the family ── */
const family = data.family.map(({ title, ids }) => `            <section><h3>${esc(title)}</h3><ul>
${ids.map((id) => data.nodes.find((node) => node.id === id)).map((node) => `              <li id="card-${node.id}"><b>${esc(node.name)}</b>${node.status ? `<span class="status">${esc(node.status)}</span>` : ''}<p>${esc(node.short_line)}</p><p class="links">${linksOf(node).map(({ href, label }) => `<a href="${href}" aria-label="${esc(node.name)}: ${esc(label)}">${esc(label)}</a>`).join('')}</p></li>`).join('\n')}
            </ul></section>`).join('\n');
const missing = data.nodes.filter(({ id }) => !data.family.some(({ ids }) => ids.includes(id)));
if (missing.length) throw new Error(`Not in the family list: ${missing.map(({ id }) => id).join(', ')}`);

const dots = (xs) => xs.map((x) => `<circle cx="${x}" cy="28" r="5.5"/>`).join('');
const slots = {
  jsonld: structured(data, page),
  shared: `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${SHARED}</defs></svg>`,
  logo: read('page/logo.svg.html').trim(),
  run, tiles, family,
  dots: dots([12, 30, 48, 66, 84, 102, 120, 138, 156, 174, 192, 210, 228]),
  groups: dots([24, 41, 58, 104, 121, 138, 155, 201, 217]),
  faq: faqOf(data),
};
const html = page.replace(/\{\{(\w+)\}\}/g, (_, name) => {
  if (!(name in slots)) throw new Error(`No such place: ${name}`);
  return slots[name];
});
writeFileSync(at('index.html'), html);

/* ── styles and scripts ── */
writeFileSync(at('home.css'), read('page/home.css') + read('pictures/kit/picture.css').replace('calc(100svh - var(--sl-nav-height) - 16px)', '88svh') + read('pictures/more.css'));
mkdirSync(at('assets/pictures'), { recursive: true });
for (const name of ['track', 'play']) writeFileSync(at(`assets/pictures/${name}.js`), stripTypeScriptTypes(read(`pictures/kit/${name}.ts`)).replaceAll(".ts'", ".js'").replace(/[ \t]+$/gm, '').replace(/\n{3,}/g, '\n\n'));
writeFileSync(at('home.js'), read('page/home.js'));

writeStory(data);
writeLlms(data, page);
console.log(`index.html ${(html.length / 1024).toFixed(0)} KB`);
