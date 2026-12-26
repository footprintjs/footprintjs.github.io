/* The story in 3D at the top of the page: its words, its lines, and whether every moment of it can be drawn. It needs `npm install`. */
import assert from 'node:assert/strict';
import { existsSync, globSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { FROM, SAYS, STOPS, T, WORDS } from '../film/script.ts';
import { along, ribbons } from '../film/strokes.ts';
import { ISLES, MIDDLES } from '../film/isles.ts';
import { inside } from '../film/press.ts';
import { written } from '../pictures/kit/hand.ts';
import { BODIES, holds, SMALL } from '../pictures/system.ts';
import { sourcesOf } from '../scripts/film-sources.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const html = readFileSync(root + 'index.html', 'utf8');
const told = JSON.parse(html.match(/<script type="application\/json" data-told>([\s\S]*?)<\/script>/)[1]);
const kept = JSON.parse(readFileSync(root + 'record/refund.json', 'utf8'));
const session = JSON.parse(readFileSync(root + 'record/trail.json', 'utf8'));
/** The two files of the small screen that ran: the app as it was, and what comes beside it. */
const [app, beside] = ['app.js', 'trail.js'].map((name) => readFileSync(root + 'record/desk/' + name, 'utf8'));
const said = (title) => WORDS.find((each) => each.title === title).text;
/** Whether a line that is shown is a line of the file. Where it has a "…", the file says more. */
const isIn = (file, shown) => file.split('\n').some((line) => { let from = 0; return shown.split('…').every((part) => { const at = line.indexOf(part.trim(), from); from = at + part.trim().length; return at >= 0; }); });
/** The lines in a box of code on the page, without its comments. A line that goes on below is one line. */
const boxOf = (label) => html.match(new RegExp(`<pre[^>]* aria-label="${label}"><code>([^]*?)</code>`))[1].replace(/<[^>]+>/g, '').replace(/\n(?=  |\})/g, ' ').replace(/ {2,}/g, ' ').replaceAll('&gt;', '>').replaceAll('&lt;', '<').replaceAll('&amp;', '&').split('\n').filter((line) => line && !line.startsWith('//'));

test('a name that would leave the window moves in, but it stays near its island', () => {
  const at = (x) => inside({ x, y: 0, wide: 100, tall: 30 }, 400);
  assert.deepEqual([200, 54, 346].map(at), [200, 54, 346]); // all of it is in the window
  assert.deepEqual([40, 360].map(at), [54, 346]); // some of it is not
  assert.deepEqual([-300, 700].map(at), [-272, 672]); // its island is far outside, and so is the name
});

test('the film on the page is made from the sources', () => {
  const made = readFileSync(root + 'assets/film/film.js', 'utf8').slice(0, 300).match(/Sources: (\w+)/)?.[1];
  assert.equal(made, sourcesOf(root), 'assets/film/film.js is out of date: run "npm install && npm run film"');
});

test('the film shows the drawing, the code and the values of the recorded run', () => {
  assert.deepEqual([told.boxes, told.ran, told.behind, told.state], [kept.boxes, kept.ran, kept.behindTheAnswer, kept.state]);
  assert.deepEqual(told.calls.map(({ name }) => name), Object.values(kept.boxes));
  assert.deepEqual(Object.keys(told.places), Object.keys(kept.boxes));
  for (const id of Object.keys(kept.boxes)) assert.ok(told.marks.some(({ of }) => of === id), id);
  assert.deepEqual([...new Set(told.marks.map(({ of }) => of))].sort(), [...Object.keys(kept.boxes), 'note', 'ways'].sort());
});

test('the other pattern shows the code, the presses and the way back of the recorded session', () => {
  const { buttons, presses, behind, needs, inside } = told.trail;
  assert.deepEqual([buttons, behind], [session.buttons, session.behindTheVoucher]);
  assert.deepEqual(presses, session.presses.map(({ button, by, wrote }) => ({ button, by, wrote })));
  // the agent came too early once, and the page says so. At that moment the screen offered it the other buttons
  assert.deepEqual([session.early.ok, session.early.by, [[needs.key, needs.value]]], [false, 'agent', session.early.needs]);
  assert.deepEqual(session.early.offered, Object.keys(buttons).filter((id) => id !== needs.button));
  assert.ok(html.includes('The agent tried to send the voucher first, and was refused.'));
  // a click of a person goes to the app, and the library does not stop it. So the rule in the names is one for agents
  assert.ok(html.includes('when an agent may press it. For people, your app decides, as before.'));
  // both of them were there, and what played no part is not on the way back
  assert.deepEqual([...new Set(presses.map(({ by }) => by))].sort(), ['agent', 'user']);
  assert.deepEqual(session.presses.filter(({ button }) => !behind.includes(button)).map(({ button }) => button), ['see-photos', 'write-note']);
  // the table below the film has the same rows
  const rows = [...html.match(/<tbody>([\s\S]*?)<\/tbody>/)[1].matchAll(/<tr class="(\w+)( behind)?"><td>\d<\/td><td>\w+<\/td><td>([^<]+)<\/td>/g)];
  assert.deepEqual(rows.map(([, by, found, name]) => [by, Boolean(found), name]), presses.map(({ button, by }) => [by, behind.includes(button), buttons[button]]));
  // the plan inside the button, and what it decided, is what this press left on the screen
  const { runs, ...run } = session.inside;
  assert.deepEqual(inside, run);
  assert.equal(presses.find(({ button }) => button === inside.button).wrote.voucher, inside.state.voucher);
  assert.deepEqual([inside.ran, inside.behind], [['points', 'rule', 'ten'], ['ten', 'rule', 'points']]);
  assert.equal(inside.boxes.ten, inside.state.voucher);
  assert.ok(inside.state.points >= parseInt(inside.rule, 10));
});

test('the lines of code about the buttons are lines of the two files that ran', () => {
  const { button, runs, was, added } = told.trail.beside;
  assert.deepEqual(was.map(([what]) => what), ['model', 'controller', 'view']);
  for (const [, line] of was) assert.ok(isIn(app, line), line);
  for (const line of added) assert.ok(isIn(beside, line), line);
  assert.deepEqual([added[0].split("'")[1], added[1]], [button, `'${button}': ${runs}`]);
  // each line stands under its own word, and what is opened in it is closed
  assert.deepEqual(was.map(([, line]) => line.split(/ = |\(/)[0]), ['desk', runs, 'button']);
  for (const line of [...was.map(([, one]) => one), ...added]) for (const [open, close] of ['()', '{}']) assert.equal(line.split(open).length, line.split(close).length, line);
  // the same in the boxes of the page
  for (const [label, file, many] of [['The button in the code of the app', app, 3], ['The three things that come beside the button', beside, 4], ['The four buttons in code', beside, 4]]) {
    const lines = boxOf(label);
    assert.equal(lines.length, many, label);
    for (const line of lines) assert.ok(isIn(file, line), line);
  }
  assert.ok(!isIn(beside, "'write-note': readNote") && !isIn(app, "button('Write note', …, writeNote)"));
});

test('the app knows nothing of what comes beside it, and ends the same without it', () => {
  assert.match(said('Your app is already there.'), /a button calls your function when somebody clicks it\. That stays as it is\.$/);
  assert.doesNotMatch(app.replace(/\/\*[^]*?\*\/|\/\/.*/g, ''), /hcifootprint|session|trail|watchPage|registerActions|serveToAgent/);
  assert.deepEqual([...app.matchAll(/\bfrom '([^']+)'/g)].map(([, file]) => file), ['./voucher.js']);
  assert.ok(html.includes('Here your app runs as it always did, and the library listens beside it.'));
  assert.deepEqual(session.withoutTrail, session.state);
});

test('a click of a person and a call of an agent run the same function, and each leaves a print', () => {
  assert.deepEqual(session.twoWays, { button: 'write-note', by: ['user', 'agent'], ran: 2 });
  assert.deepEqual([told.trail.beside.button, told.trail.twoWays], [session.twoWays.button, session.twoWays.by]);
  assert.match(said('Two ways in, one function.'), /^A person clicks the button, an agent asks for it by name\. The same function does the work, and each press leaves a print\.$/);
  assert.ok(html.includes('An agent asks for the name, and the same function runs.'));
});

test('the run in the button is found by the name of the press that started it', () => {
  const { inside: { runs, button, state } } = session;
  const mine = runs.filter(({ startedBy }) => startedBy.startsWith(`desk.${button}#`));
  assert.deepEqual(mine.map(({ voucher }) => voucher), [state.voucher]);
  // there was another run to be mistaken for it
  assert.ok(runs.some(({ startedBy, voucher }) => !mine.some((one) => one.startedBy === startedBy) && voucher !== state.voucher));
});

test('what the film says about the presses is in the record', () => {
  const { presses, needs, behind, inside } = told.trail;
  const who = (id) => presses.find(({ button }) => button === id).by;
  assert.equal(said('Ask why here too.'), 'The agent sent the voucher. It could, because you had opened the order, and the answer was no.');
  assert.deepEqual([who('send-voucher'), who('open-order'), behind, needs], ['agent', 'user', ['send-voucher', 'open-order'], { button: 'send-voucher', key: 'answer', value: 'No refund' }]);
  assert.match(said('And both fit together.'), /^The agent’s press starts a small flowchart/);
  assert.equal(who(inside.button), 'agent');
  // a press that the screen refuses leaves no print, so the words speak only of those that work
  assert.match(said('The prints draw the way.'), /^Each press that works leaves one/);
  assert.equal(presses.filter(({ button }) => button === needs.button).length, 1);
});

test('the card about both patterns shows what the two records hold', () => {
  const { buttons, presses, state, behindTheVoucher, inside } = session;
  const card = html.match(/<div class="sheet-card both">[\s\S]*?The code of this run/)[0];
  const seen = card.match(/aria-label="([^"]+)"/)[1].toLowerCase();
  for (const name of [...behindTheVoucher.map((id) => buttons[id]), inside.boxes.points, inside.boxes.ten, inside.boxes.five]) assert.ok(seen.includes(name.toLowerCase()), name);
  for (const word of [state.voucher, `${inside.state.points} points`, inside.rule, state.answer]) assert.ok(card.includes(word), word);
  assert.ok(card.includes('Here an agent sends a voucher, and a flowchart decides how much it is worth.'));
  assert.equal(presses.find(({ button }) => button === inside.button).by, 'agent');
  // what is behind the voucher is green, and nothing else
  assert.equal(card.match(/class="pen-line good"/g).length, behindTheVoucher.length + inside.behind.length);
});

test('a print points back to earlier ones in both records, as the page says', () => {
  assert.ok(html.includes('Here a print points back to earlier ones: a step to the values it read, a press to what its rule needed.'));
  assert.match(WORDS.at(-1).text, /Both leave a connected record/);
  // a step to the values it read
  assert.match(kept.says, /Find order \(find#1\) ← via daysAgo [\s\S]*Refund asked \(asked#0\) ← via order \[wrote: order\]/);
  // a press to what its rule needed: the press that wrote it is the next one on the way back
  const { presses, behindTheVoucher } = session;
  const needed = presses.find(({ button }) => button === 'send-voucher').allowedBy;
  assert.ok(needed.length);
  assert.deepEqual(behindTheVoucher, ['send-voucher', presses.find(({ wrote }) => needed.every((key) => key in wrote)).button]);
});

test('the page says what the patterns are for, and that nobody has measured how much they help', () => {
  const part = html.match(/<section class="made-for"[\s\S]*?<\/section>/)[0];
  for (const word of ['Understand', 'Build', 'Debug', 'Watch']) assert.ok(part.includes(`>${word}</span>`), word);
  assert.ok(part.includes('Both leave a connected record.'));
  assert.ok(part.includes('How much they help an AI, we have not measured yet.'));
});

test('the words come one after the other, and each says where its picture comes from', () => {
  assert.equal(SAYS.length, WORDS.length + 1);
  SAYS.slice(1).forEach(([from], i) => assert.ok(from >= SAYS[i][1]));
  STOPS.forEach((stop, i) => assert.ok(stop <= T.end && stop < SAYS[i][1] && stop >= SAYS[i][0], `stop ${i}`));
  // nothing before the board comes back is recorded, and the page says so
  for (const { title, from } of WORDS) {
    const card = html.match(new RegExp(`data-say><p class="film-title"><span class="read">${title.replace('.', '\\.')}</span>[\\s\\S]*?</div>`))?.[0];
    assert.ok(card, title);
    if (from) assert.ok(card.includes(FROM[from]), title);
  }
  assert.deepEqual(WORDS.map(({ from }) => from), ['drawn', 'drawn', 'drawn', 'code', 'run', 'run', 'drawn', 'code', 'code', 'screen', 'screen', 'screen', 'screen', '']);
});

test('every island leads to a library of the page', () => {
  const data = readFileSync(root + 'ecosystem-views.json', 'utf8');
  for (const { id, href } of ISLES) {
    assert.ok(data.includes(`"href": "${href}"`), id);
    assert.ok(html.includes(`href="${href}" data-isle="${id}"`), id);
  }
});

test('without 3D and without scripts the drawn picture is there', () => {
  assert.match(html, /<figure class="run" data-picture/);
  const css = readFileSync(root + 'board.css', 'utf8');
  assert.match(css, /\.stage > :is\(canvas, \.tells, \.isles, \.scroll-on, \.parts\) \{ display: none; \}/);
  assert.match(css, /\.flies \.stage > \.run \{ display: none; \}/);
});

/** The rules of a style sheet: what each one is for, and what it says. */
const rules = (path) => [...readFileSync(root + path, 'utf8').replace(/\/\*[^]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(([, names, says]) => [names.trim(), says]);

test('the whole story can be read aloud, also the parts that are not there at this moment', () => {
  const words = rules('page/film.css').filter(([names]) => /\[data-say\]$/.test(names) || /\[data-say\]\.on,/.test(names));
  assert.ok(words.length > 3);
  for (const [names, says] of words) assert.doesNotMatch(says, /visibility|display: none/, names);
  assert.doesNotMatch(readFileSync(root + 'film/play.ts', 'utf8'), /\binert\b|aria-hidden/);
});

test('the button that stops all that moves is part of the story, and no ornament moves without an end', () => {
  assert.match(html, /<div class="parts">\s*<button type="button" class="play" data-play-pictures hidden>/); // what it does: `visitor.test.mjs`
  const sheets = globSync('{page,pictures}/**/*.css', { cwd: root });
  assert.ok(sheets.length > 5);
  for (const sheet of sheets) for (const [names, says] of rules(sheet)) assert.doesNotMatch(says, /animation[^;]*\binfinite\b/, `${sheet}: ${names}`);
});

test('without 3D the story ends with the same two patterns and the same libraries', () => {
  const drawn = html.match(/<figure class="run" data-picture[\s\S]*?<ol class="turns"/)[0];
  const seen = drawn.match(/role="img" aria-label="([^"]+)"/)[1];
  for (const { lines } of Object.values(MIDDLES)) for (const one of lines) assert.ok(drawn.includes(`>${one}</text>`), one);
  // and no name of a pattern leaves the picture, which is 400 wide
  const pills = [...drawn.matchAll(/<g transform="translate\((\d+) \d+\)"><g class="middle"[^>]*><rect x="-([\d.]+)"/g)].map(([, x, half]) => [Number(x) - half, Number(x) + Number(half)]);
  assert.equal(pills.length, 2);
  for (const [left, right] of pills) assert.ok(left > 5 && right < 395, `${left}…${right}`);
  for (const { name, also } of ISLES) {
    assert.ok(drawn.includes(`>${name}</text>`) && seen.includes(name), name);
    for (const line of also ?? []) assert.ok(drawn.includes(`>${line}</text>`), line);
  }
  assert.match(seen, /Next to it is a trail that nobody planned, with HACI Footprint and VizFootprint\. foottrace stands between the two, larger than the others: footprints lead to it from footprintjs and from HACI Footprint, and it goes back in time through both records\.$/);
});

test('at the drawn end each library has come to its place, and prints lead to foottrace from both sides', async () => {
  const { family } = await import('../pictures/family.ts');
  const tracks = [];
  const [away, ends] = [10, 18.2];
  const { below, above } = family((track) => `data-t="${tracks.push(track) - 1}"`, away, ends);
  const late = (n, t = ends - 3) => tracks[n].look(t);
  // all of it can be seen for three seconds, and then goes
  const isles = new Map([...above.matchAll(/<g class="island" data-t="(\d+)">[\s\S]*?<text y="(?:39|46)">([^<]+)<\/text>/g)].map(([, n, name]) => [name, late(n)]));
  assert.deepEqual([...isles.keys()].sort(), ISLES.map(({ name }) => name).sort());
  for (const [name, { o, s }] of isles) assert.deepEqual([o, s], [1, 1], name);
  const names = [...above.matchAll(/<g class="middle" data-t="(\d+)">/g)].map(([, n]) => late(n).o);
  assert.deepEqual(names, Object.keys(MIDDLES).map(() => 1));
  for (const [, n, name] of above.matchAll(/<g class="(?:island|middle)" data-t="(\d+)">[\s\S]*?<text[^>]*>([^<]+)<\/text>/g)) assert.equal(late(n, ends + 0.35).o, 0, `${name} stays`);
  const app = above.match(/data-t="(\d+)"/)[1]; // the small screen of the trail comes first
  for (const n of [app, ...[...below.matchAll(/data-t="(\d+)"/g)].map(([, n]) => n)]) assert.equal(late(n, ends + 0.35).o, 0, `part ${n} stays`);
  // foottrace opens the records of both sides
  const prints = [...below.matchAll(/<g data-t="(\d+)"><g transform="translate\(([\d.]+) ([\d.]+)\)/g)].map(([, n, x, y]) => ({ there: late(n).o, x: Number(x), y: Number(y) }));
  const far = ({ x, y }, name) => Math.hypot(x - isles.get(name).x, y - isles.get(name).y);
  assert.ok(prints.length > 5 && prints.every(({ there }) => there === 1));
  const second = prints.findIndex((one) => far(one, 'HACI Footprint') < 20);
  for (const [from, way] of [['footprintjs', prints.slice(0, second)], ['HACI Footprint', prints.slice(second)]]) assert.ok(way.length > 5 && far(way[0], from) < 20 && far(way.at(-1), 'foottrace') < 20, from);
});

test('a path becomes points, and a ribbon is drawn from its beginning to its end', () => {
  assert.deepEqual(along('M0 0L3 0L3 4'), [[[0, 0], [3, 0], [3, 4]]]);
  const curve = along('M0 0C1 0 2 0 3 0', 3)[0];
  assert.deepEqual([curve.length, curve[0], curve.at(-1)], [4, [0, 0], [3, 0]]);
  assert.throws(() => along('M0 0H4'), /does not know/);
  const lines = written('Say no', [0, 0]).map(({ d }) => ({ d, color: '#1d2a5c', wide: 1 }));
  const all = ribbons(lines);
  assert.equal(all.position.length, all.color.length);
  assert.ok(Math.max(...all.index) < all.position.length / 3);
  let before = -1;
  for (let i = 0; i <= 50; i += 1) { const now = all.upTo(i / 50); assert.ok(now >= before && now % 3 === 0); before = now; }
  assert.deepEqual([all.upTo(0), all.upTo(1)], [0, all.index.length]);
  // the pen is where the line ends
  const { x, y } = all.pen(1);
  const last = along(lines.at(-1).d).at(-1).at(-1);
  assert.ok(Math.hypot(x - last[0], y - last[1]) < 1e-6);
});

test('each library is on its own side, and foottrace is there for both', () => {
  const side = (way) => ISLES.filter(({ of }) => of === way).map(({ id }) => id).sort();
  assert.deepEqual(side('trail'), ['hcifootprint', 'vizfootprint']);
  assert.deepEqual(side('flow'), ['agentfootprint', 'blueprint', 'footprintjs', 'storyreel']);
  // it belongs to no side: one road comes from each. Viz writes a record of its own kind, and foottrace does not read it: https://github.com/footprintjs/vizfootprint (README, limits)
  assert.deepEqual(side(undefined), ['foottrace']);
  assert.deepEqual(ISLES.filter(({ reads }) => reads).map(({ id, reads }) => [id, reads]), [['foottrace', ['footprintjs', 'hcifootprint']]]);
  const [foottrace] = ISLES.filter(({ large }) => large);
  assert.deepEqual([foottrace.id, foottrace.large > 1, foottrace.also], ['foottrace', true, ['Go back in time.', 'Walk back to why.']]);
  // and in a wide window as in a high one it lies between the two that it reads, and between the two patterns
  for (const [view, along] of [['wide', 0], ['narrow', 1]]) {
    const at = foottrace[view][along];
    assert.ok(at > MIDDLES.flow[view][along] && at < MIDDLES.trail[view][along], view);
    const [one, other] = foottrace.reads.map((name) => ISLES.find(({ id }) => id === name)[view][0]);
    assert.ok(one < foottrace[view][0] && foottrace[view][0] < other, view);
  }
});

test('the rings are what the packages need', () => {
  const needs = JSON.parse(readFileSync(root + 'record/needs.json', 'utf8'));
  holds(needs);
  const other = (name, needed) => ({ ...needs, packages: { ...needs.packages, [name]: { ...needs.packages[name], needs: needed } } });
  assert.throws(() => holds(other('vizfootprint', ['footprintjs'])), /vizfootprint does not need foottrace/);
  assert.throws(() => holds(other('agentfootprint', ['footprintjs', 'foottrace', 'another'])), /needs another too/);
  assert.throws(() => holds(other('foottrace', ['footprintjs'])), /in the middle/);
  assert.throws(() => holds(other('smallbusiness-footprint', ['footprintjs', 'foottrace'])), /Blueprint/);
  // the helpers that are not drawn are named below the picture
  for (const [name, { needs: all }] of Object.entries(needs.packages)) for (const small of all.filter((each) => SMALL.includes(each))) assert.ok(html.toLowerCase().includes(small), `${name} needs ${small}`);
  // every library of the picture has its link below it
  const list = html.slice(html.indexOf('id="family-title"'));
  for (const { name, also } of BODIES) for (const each of [name, also?.split(' ').at(-1)]) if (each) assert.ok(list.includes(`${each}</`), each);
});

test('where nobody has a plan they take turns, each goes on from where the other one stopped, and the voucher comes after the order', { skip: !existsSync(root + 'node_modules/three') && 'npm install' }, async () => {
  const { LEGS } = await import('../film/scene/relay.ts');
  const { PLACES } = await import('../film/scene/screen.ts');
  LEGS.slice(1).forEach(({ who, by }, i) => { assert.notEqual(who, LEGS[i].who); assert.deepEqual(by[0], PLACES[LEGS[i].button]); });
  const way = LEGS.map(({ button }) => button);
  assert.deepEqual([...way].sort(), Object.keys(told.trail.buttons).sort());
  assert.ok(way.indexOf('open-order') < way.indexOf('send-voucher'));
});

test('they take turns like a baton: nobody walks, or wants something, while the other one does', { skip: !existsSync(root + 'node_modules/three') && 'npm install' }, async () => {
  const { LEGS, turns, wishes } = await import('../film/scene/relay.ts');
  const { pop } = await import('../film/ink.ts');
  const { buttons } = told.trail;
  const moments = Array.from({ length: Math.round((T.clears - T.shown) * 1000) }, (_, i) => T.shown + i / 1000);
  const order = [];
  for (const t of moments) {
    // while the baton goes on, one hand comes down and the other one up. Never are both of them more than half way up
    const [has, wants] = [(who) => turns(who, t) > 0.5, (who) => wishes(who, buttons).some(({ from, until }) => pop(t, from, until, 0.06) > 0.5)].map((is) => ['you', 'agent'].filter(is));
    assert.ok(has.length < 2, `both have their turn at ${t}`);
    assert.ok(wants.length < 2, `both want something at ${t}`);
    if (has.length && order.at(-1) !== has[0]) order.push(has[0]);
  }
  assert.deepEqual(order, LEGS.map(({ who }) => who));
  // and later, at one button: first the click of a person, then the call of an agent
  assert.ok(T.clicked <= T.taps && T.tapped <= T.calls && T.called <= T.leaves);
});

test('who chooses a part of the story sees all that this part tells', () => {
  const done = [0, T.lands, T.ties, T.guessed, T.built, T.answered, T.walked, T.roamed, T.clicked, T.added, T.called, T.wandered, T.followed, T.backed, T.there];
  assert.equal(done.length, STOPS.length);
  STOPS.forEach((stop, i) => assert.ok(stop >= done[i], `stop ${i} is at ${stop}, before ${done[i]}`));
});

test('a new part makes the way longer, and the story does not run faster', () => {
  const high = Number(readFileSync(root + 'page/film.css', 'utf8').match(/\.flies \.story \{[^}]*height: (\d+)svh/)[1]);
  // a window and a bit of scrolling for each part, as it was from the beginning
  assert.ok(Math.abs((high - 100) / T.end - 110) < 1, `${(high - 100) / T.end}`);
});

test('every moment can be drawn, in both directions, on a wide and on a high window', { skip: !existsSync(root + 'node_modules/three') && 'npm install' }, async () => {
  // a page without a screen
  const pen = new Proxy({}, { get: (_, name) => (name === 'measureText' ? (text) => ({ width: text.length * 38 }) : () => {}), set: () => true });
  globalThis.document = { createElement: () => ({ width: 0, height: 0, getContext: () => pen }) };
  const { Group, Matrix4, Mesh } = await import('three');
  const [matrix, nowhere] = [new Matrix4(), new Matrix4()];
  const { parts } = await import('../film/film.ts');
  const opened = () => {
    const world = new Group();
    const { play } = parts(world, told, 60);
    return (t, high) => {
      const names = play(t, 2 + t, 1, high);
      world.updateMatrixWorld(true);
      const seen = [];
      world.traverseVisible((one) => {
        assert.ok(one.matrixWorld.elements.every(Number.isFinite), `at ${t}`);
        // a print that nobody has put anywhere would lie in the middle, as large as a table
        if (one.isInstancedMesh) for (let i = 0; i < one.count; i += 1) { one.getMatrixAt(i, matrix); assert.ok(!matrix.equals(nowhere), `a lost print at ${t}`); }
        if (one instanceof Mesh) seen.push(one.matrixWorld.elements.map((each) => each.toFixed(4)).join());
      });
      return { seen, names };
    };
  };
  const moments = Array.from({ length: Math.ceil(T.end * 10) }, (_, i) => i / 10);
  const turned = opened();
  for (const high of [false, true]) {
    const look = opened();
    const forward = moments.map((t) => look(t, high));
    const back = [...moments].reverse().map((t) => look(t, high)).reverse();
    forward.forEach((here, i) => assert.deepEqual(back[i], here, `the picture at ${moments[i]} is another one on the way back`));
    for (const { seen } of forward) assert.ok(seen.length > 5);
    // somebody turns the phone, and it is as if the page had been opened like this
    for (let i = 0; i < moments.length; i += 4) {
      turned(moments[i], !high);
      assert.deepEqual(turned(moments[i], high), forward[i], `the picture at ${moments[i]} is another one after a turn`);
    }
    const { names } = look(T.end, high);
    assert.deepEqual(names.map(({ id }) => id).sort(), [...Object.keys(MIDDLES), ...ISLES.map(({ id }) => id)].sort());
    assert.ok(names.every(({ there }) => there === 1));
    assert.equal(look(T.away - 0.1, high).names.length, 0);
  }
});

test('the eye passes its places without going further than the next one, and rests at the end', async (t) => {
  if (!existsSync(root + 'node_modules/three')) return t.skip('npm install');
  const { glide, NARROW, WIDE } = await import('../film/eye.ts');
  for (const shots of [WIDE, NARROW]) {
    shots.slice(1).forEach(([when], i) => assert.ok(when > shots[i][0]));
    assert.ok(shots.at(-1)[0] >= T.end);
    for (const which of [1, 2, 3, 4, 5, 6, 7]) shots.slice(1).forEach((shot, i) => {
      const [low, high] = [Math.min(shot[which], shots[i][which]), Math.max(shot[which], shots[i][which])];
      for (let u = 0; u <= 1; u += 0.1) { const now = glide(shots, shots[i][0] + (shot[0] - shots[i][0]) * u, which); assert.ok(now >= low - 1e-9 && now <= high + 1e-9); }
    });
  }
});
