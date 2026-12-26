#!/usr/bin/env node
/* Puts the front page together, so that what a visitor and a crawler get is one finished file:

     index.html, home.css, home.js   the front page, from page/ and the pictures in pictures/
     board.css                       its look: a whiteboard. The pages of the libraries do not have it
     story/index.html                its library list, from ecosystem-views.json
     footprint-blueprint/, smallbusiness-footprint/   the pages of these two libraries, from page/library/
     llms.txt                        the same facts for AI readers

   Run it after a change:   node scripts/build.mjs   (Node 24, nothing to install) */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import { colours, Sheet } from '../pictures/kit/frames.ts';
import { SHARED } from '../pictures/kit/iso.ts';
import { byKind, byStep, fromFiles, fromFlow, road, STEPS } from '../pictures/doodles.ts';
import { ISLES, MIDDLES } from '../film/isles.ts';
import { FROM, WORDS } from '../film/script.ts';
import { FLOW, PLACES } from '../pictures/run.ts';
import { FILES, nameOf } from '../pictures/today.ts';
import { beside, FOR, planned, together, wandering } from '../pictures/trails.ts';
import { CALLS, universe } from '../pictures/universe.ts';
import { BESIDE, LINES, NAMED, NEEDS, SESSION } from '../pictures/session.ts';
import { ASKED, system } from '../pictures/system.ts';
import { TILES } from '../pictures/tiles.ts';
import { drawnAs, figure, frames } from './figure.mjs';
import { byHand, writeByHand } from './hand.mjs';
import { writeLibraries } from './libraries.mjs';
import { faqOf, structured, esc, linksOf } from './facts.mjs';
import { writeStory } from './story.mjs';
import { writeLlms } from './llms.mjs';

const at = (path) => new URL('../' + path, import.meta.url);
const read = (path) => readFileSync(at(path), 'utf8');
const data = JSON.parse(read('ecosystem-views.json'));
const page = read('page/home.html');

/* a picture at the moment that stands before anything moves */
const drawn = (sheet, picture, seen) => drawnAs(picture.at(sheet.still), picture, seen);

/* ── the run at the top ── */
const told = universe();
const TURNS = [
  ['It begins on a whiteboard.', 'Boxes, arrows, a decision. Your business logic is a flowchart.'],
  ['Then it is cut into code.', 'Controllers, models, services, views. The steps go into different files, and the arrows get lost.'],
  ['Then come logs and traces.', 'They say what ran, and in which order. Why is only there if somebody wrote it down.'],
  ['Then an AI has to work it out.', 'It reads all the lines and draws the board again. Where the lines say nothing, it has to guess.'],
  ['You had that drawing on day one.', 'So keep it. Each box becomes a step in the code, with the same name. You write it, or your AI does.'],
  ['It runs, and keeps its own record.', 'Ask why, and only the steps behind the answer light up. The points played no part.'],
  ['Two patterns. One family.', 'One is how your app works, the other is how it is used. Both leave a connected record.'],
];
const run = figure({
  sheet: told.sheet, picture: told.picture, drawn: told.drawn, turns: told.turns, words: TURNS,
  seen: 'Somebody draws six steps on a whiteboard, with arrows between them: refund asked, find order, count points, in time, pay back, say no. Then the boxes are cut out and go into four files: controller, order model, payment service and view. The arrows fall down. Each file writes lines of a log, and a trace ties the lines of one request together. A robot reads all of them and draws the board again, with question marks and an empty box, and asks: because of the points? Then the first drawing is back. It is laid down, and each box becomes a step of the code. It runs. A refund is asked for. The order is 45 days old, the limit is 30, and the answer is: no refund. A person asks why. The steps behind the answer light up in green: say no, in time, find order, refund asked. Count points stays dark. Then the flow becomes small, with footprintjs, AgentFootprint, Blueprint and StoryReel around it. Next to it is a trail that nobody planned, with HACI Footprint and VizFootprint. foottrace stands between the two, larger than the others: footprints lead to it from footprintjs and from HACI Footprint, and it goes back in time through both records.',
  more: '',
});

const proof = `<details class="says"><summary>The run is real. See what the library prints.</summary><pre tabindex="0">${esc(told.says)}</pre><p>What comes before the run, from the files to the robot, is a drawn example of how it often goes. The lines with ⚠ say that a step also used something from outside the record, so the way back may be incomplete there. The table with the orders is outside too, and the library does not notice that. <a href="https://github.com/footprintjs/footprintjs.github.io/blob/main/record/refund.mjs">The code of this run</a></p></details>`;

/* ── the same story in 3D: its words, the names of the libraries, and what the film needs to know ── */
const kept = JSON.parse(read('record/refund.json'));
const stepsOf = Object.entries(FLOW.boxes);
const film = {
  marks: told.strokes, boxes: FLOW.boxes, places: PLACES, ran: kept.ran, behind: kept.behindTheAnswer, state: kept.state,
  files: FILES.map(({ name, kind, steps }) => ({ name, kind, steps: steps.map((id) => ({ id, name: nameOf(FLOW.boxes[id]) })) })),
  calls: CALLS.map(({ before, name }) => ({ before, name })),
  trail: { buttons: SESSION.buttons, beside: BESIDE, twoWays: SESSION.twoWays.by, presses: SESSION.presses.map(({ button, by, wrote }) => ({ button, by, wrote })), behind: SESSION.behindTheVoucher, needs: NEEDS, inside: { button: SESSION.inside.button, boxes: SESSION.inside.boxes, ran: SESSION.inside.ran, behind: SESSION.inside.behind, state: SESSION.inside.state, rule: SESSION.inside.rule } },
};
if (stepsOf.length !== CALLS.length) throw new Error('A step of the flow has no line of code.');
const tells = WORDS.map(({ title, text, from }) => `<div class="tells" data-say><p class="film-title">${byHand(title)}</p><p>${esc(text)}</p>${from ? `<p class="source">${esc(FROM[from])}</p>` : ''}</div>`).join('\n          ');
const isles = ISLES.map(({ id, name, also, reads, href }) => `<a${reads ? ' class="opens"' : ''} href="${href}" data-isle="${id}">${esc(name)}${also ? `<small>${also.map(esc).join(' <br>')}</small>` : ''}</a>`).join('')
  + Object.values(MIDDLES).map(({ id, lines, also, href }) => `<a class="middle" href="${href}" data-isle="${id}">${lines.map(esc).join(' <br>')}<small>${esc(also)}</small></a>`).join('');
const stops = ['Build software you can ask why', ...WORDS.map(({ title }) => title)].map((title) => `<a href="#story" data-stop aria-label="${esc(title)}"><i></i></a>`).join('');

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

/* ── what is built from what ── */
const whole = (() => {
  const { picture, still } = system();
  const sheet = new Sheet(picture, still);
  const seen = 'A drawn solar system. In the middle is a whiteboard with a small flowchart, and its name is: the idea. On the inner ring are footprintjs and foottrace. On the outer ring are AgentFootprint, HACI Footprint, VizFootprint, StoryReel with StoryDeck, and Blueprint with Smallbusiness on it. Between HACI Footprint and VizFootprint the ring is made of footprints.';
  return `<div class="system" data-picture style="${colours(picture)}"><div class="picture">${drawn(sheet, picture, seen)}</div>${frames(sheet)}</div>`;
})();

/* ── the family ── */
const family = data.family.map(({ title, ids }) => `            <section><h3>${esc(title)}</h3><ul>
${ids.map((id) => data.nodes.find((node) => node.id === id)).map((node) => `              <li id="card-${node.id}"><b>${esc(node.name)}</b>${node.status ? `<span class="status">${esc(node.status)}</span>` : ''}<p>${esc(node.short_line)}</p><p class="links">${linksOf(node).map(({ href, label }) => `<a href="${href}" aria-label="${esc(node.name)}: ${esc(label)}">${esc(label)}</a>`).join('')}</p></li>`).join('\n')}
            </ul></section>`).join('\n');
const missing = data.nodes.filter(({ id }) => !data.family.some(({ ids }) => ids.includes(id)));
if (missing.length) throw new Error(`Not in the family list: ${missing.map(({ id }) => id).join(', ')}`);

/* the way back in words: each print behind the voucher, and what it needed from the one before */
const because = (() => {
  const back = SESSION.behindTheVoucher.map((id) => SESSION.presses.findIndex(({ button }) => button === id));
  const [last, first] = back;
  if (back.length !== 2 || NEEDS.button !== SESSION.presses[last].button || !(NEEDS.key in SESSION.presses[first].wrote)) throw new Error('The words about the way back do not fit the record.');
  return `Print ${last + 1} was only allowed because <code>${esc(NEEDS.key)}</code> was <code>${esc(NEEDS.value)}</code>. That was written by print ${first + 1}. The photos and the note played no part.`;
})();
/* where both meet, in words: from the voucher into the run, and from the press to the screen */
const joined = (() => {
  const { state: { answer }, presses, behindTheVoucher, inside: { button, state, rule, behind } } = SESSION;
  const who = (id) => presses.find((press) => press.button === id).by;
  if (behind.join() !== 'ten,rule,points' || button !== 'send-voucher' || behindTheVoucher.join() !== 'send-voucher,open-order' || who('send-voucher') !== 'agent' || who('open-order') !== 'user' || answer !== 'No refund') throw new Error('The words about both patterns do not fit the record.');
  return `Why <code>${esc(state.voucher)}</code>? The order had ${state.points} points, and the rule is “${esc(rule)}”. And why could the agent send it? A person had opened the order, and its answer was <code>${esc(answer)}</code>.`;
})();
/* the lines of one button, as it was and with what comes beside it. A long line goes on in the next one, so that it can be read on a phone */
const opened = (line) => { let deep = 0; return line.replace(/\{ | \}/g, (at) => (at === '{ ' ? `{\n${'  '.repeat(deep += 1)}` : `\n${'  '.repeat(deep -= 1)}}`)); };
const inTwo = (line) => (line.length < 37 ? line : line.includes(' => ') ? line.replace(' => ', ' =>\n  ') : opened(line));
const [was, added] = [LINES.was, LINES.added].map((all) => all.map(({ what, lines, mark }) => `<i>// ${esc(what)}</i>\n${lines.map((line) => esc(inTwo(line)).replace(mark || /$/, (name) => (name ? `<b>${name}</b>` : ''))).join('\n')}`).join('\n\n'));
const dots = (xs) => xs.map((x) => `<circle cx="${x}" cy="28" r="5.5"/>`).join('');
const slots = {
  jsonld: structured(data, page),
  shared: `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${SHARED}</defs></svg>`,
  logo: read('page/logo.svg.html').trim(),
  run, proof, tiles, family, system: whole,
  asked: new Date(ASKED).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }),
  tells, isles, stops, scroll: byHand('Scroll').replace(/<span class="read">.*?<\/span>/, '') + '<svg class="down" viewBox="0 0 24 34"><path d="M12 3C11 11 13 18 12 29M4 21L12 30L20 20"/></svg>',
  told: JSON.stringify(film).replaceAll('<', '\\u003c'),
  // the drawings of the story, and the code that ran, a line for each step
  byKind: byKind(), byStep: byStep(), fromFiles: fromFiles(), fromFlow: fromFlow(), road: road(),
  draw: STEPS.draw(), build: STEPS.build(), runs: STEPS.run(), ask: STEPS.ask(),
  code: CALLS.map(({ before, name }) => `${before.startsWith('.') ? '  ' : ''}${esc(before)}<b>${esc(name)}</b>', …)`).join('\n'),
  // the other pattern: its two drawings, the code of the buttons, and what each press left
  planned: planned(), wandering: wandering(), together: together(), joined, beside: beside(), was, added, understand: FOR.understand(), better: FOR.build(), debug: FOR.debug(), watch: FOR.watch(),
  named: NAMED.map(({ before, name, when }) => (when ? `${esc(before).replace('{ ', '{\n  ')}<b>${esc(name)}</b>',\n  ${esc(when.slice(2))}, …\n},` : `${esc(before)}<b>${esc(name)}</b>', … },`)).join('\n'),
  presses: SESSION.presses.map(({ button, by, wrote }, i) => `<tr class="${by}${SESSION.behindTheVoucher.includes(button) ? ' behind' : ''}"><td>${i + 1}</td><td>${by === 'user' ? 'Person' : 'Agent'}</td><td>${esc(SESSION.buttons[button])}</td><td>${Object.entries(wrote).map(([key, value]) => `<code>${esc(key)}: ${esc(value)}</code>`).join(' ')}</td></tr>`).join(''),
  because,
  dots: dots([12, 30, 48, 66, 84, 102, 120, 138, 156, 174, 192, 210, 228]),
  groups: dots([24, 41, 58, 104, 121, 138, 155, 201, 217]),
  faq: faqOf(data),
};
const html = writeByHand(page).replace(/\{\{(\w+)\}\}/g, (_, name) => {
  if (!(name in slots)) throw new Error(`No such place: ${name}`);
  return slots[name];
});
writeFileSync(at('index.html'), html);

/* ── styles and scripts ── */
writeFileSync(at('home.css'), read('page/home.css') + read('pictures/kit/picture.css').replace('calc(100svh - var(--sl-nav-height) - 16px)', '88svh') + read('pictures/more.css'));
mkdirSync(at('assets/pictures'), { recursive: true });
const SCRIPTS = { 'assets/pictures/track.js': 'pictures/kit/track.ts', 'assets/pictures/play.js': 'pictures/kit/play.ts', 'assets/place.js': 'page/place.ts' };
for (const [to, from] of Object.entries(SCRIPTS)) writeFileSync(at(to), stripTypeScriptTypes(read(from)).replaceAll(".ts'", ".js'").replace(/[ \t]+$/gm, '').replace(/\n{3,}/g, '\n\n'));
writeFileSync(at('home.js'), read('page/home.js'));
writeFileSync(at('board.css'), read('page/board.css') + read('page/film.css') + read('pictures/board.css'));

writeLibraries({ data, shared: slots.shared, logo: slots.logo });
writeStory(data);
writeLlms(data, page);
console.log(`index.html ${(html.length / 1024).toFixed(0)} KB`);
