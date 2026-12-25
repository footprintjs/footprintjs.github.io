/* The story in 3D at the top of the page: its words, its lines, and whether every moment of it can be drawn. It needs `npm install`. */
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { FROM, SAYS, STOPS, T, WORDS } from '../film/script.ts';
import { along, ribbons } from '../film/strokes.ts';
import { ISLES, MIDDLES } from '../film/isles.ts';
import { written } from '../pictures/kit/hand.ts';
import { BODIES, holds, SMALL } from '../pictures/system.ts';
import { sourcesOf } from '../scripts/film-sources.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const html = readFileSync(root + 'index.html', 'utf8');
const told = JSON.parse(html.match(/<script type="application\/json" data-told>([\s\S]*?)<\/script>/)[1]);
const kept = JSON.parse(readFileSync(root + 'record/refund.json', 'utf8'));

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
  const session = JSON.parse(readFileSync(root + 'record/trail.json', 'utf8'));
  const code = readFileSync(root + 'record/trail.mjs', 'utf8');
  const { buttons, calls, presses, behind, needs } = told.trail;
  assert.deepEqual([buttons, behind], [session.buttons, session.behindTheVoucher]);
  assert.deepEqual(presses, session.presses.map(({ button, by, wrote }) => ({ button, by, wrote })));
  assert.deepEqual(calls.map(({ name }) => name), Object.values(session.buttons));
  for (const { before, name, when } of calls) assert.ok(code.includes(`${before}${name}'${when}`), name);
  // the agent came too early once, and the page says so
  assert.deepEqual([session.early.ok, session.early.by, [[needs.key, needs.value]]], [false, 'agent', session.early.needs]);
  assert.ok(html.includes('The agent tried to send the voucher first, and the screen refused.'));
  // both of them were there, and what played no part is not on the way back
  assert.deepEqual([...new Set(presses.map(({ by }) => by))].sort(), ['agent', 'user']);
  assert.deepEqual(session.presses.filter(({ button }) => !behind.includes(button)).map(({ button }) => button), ['see-photos', 'write-note']);
  // the table below the film has the same rows
  const rows = [...html.match(/<tbody>([\s\S]*?)<\/tbody>/)[1].matchAll(/<tr class="(\w+)( behind)?"><td>\d<\/td><td>\w+<\/td><td>([^<]+)<\/td>/g)];
  assert.deepEqual(rows.map(([, by, found, name]) => [by, Boolean(found), name]), presses.map(({ button, by }) => [by, behind.includes(button), buttons[button]]));
});

test('the card about both patterns shows what the two records hold', () => {
  const { buttons, boxes, presses, runs, state, rule, behind } = JSON.parse(readFileSync(root + 'record/both.json', 'utf8'));
  const card = html.match(/<div class="sheet-card both">[\s\S]*?The code of this run/)[0];
  const seen = card.match(/aria-label="([^"]+)"/)[1].toLowerCase();
  for (const name of [...Object.values(buttons), boxes.points, boxes.ten, boxes.five]) assert.ok(seen.includes(name.toLowerCase()), name);
  for (const word of [state.voucher, `${state.points} points`, rule, state.answer]) assert.ok(card.includes(word), word);
  assert.deepEqual(presses, [{ button: 'open-order', by: 'user' }, { button: 'send-voucher', by: 'agent' }]);
  // two runs were there, and the name beside the press led to the right one. What is behind the voucher is green, and nothing else
  assert.deepEqual([runs, behind], [2, { onTheScreen: ['send-voucher', 'open-order'], inTheRun: ['ten', 'rule', 'points'] }]);
  assert.equal(card.match(/class="pen-line good"/g).length, behind.onTheScreen.length + behind.inTheRun.length);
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
  assert.deepEqual(WORDS.map(({ from }) => from), ['drawn', 'drawn', 'drawn', 'code', 'run', 'run', 'code', 'screen', 'screen', '']);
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

test('each library is on its own side, and only foottrace has a road to the other one', () => {
  const side = (way) => ISLES.filter(({ of }) => of === way).map(({ id }) => id).sort();
  assert.deepEqual(side('trail'), ['hcifootprint', 'vizfootprint']);
  assert.deepEqual(side('flow'), ['agentfootprint', 'blueprint', 'footprintjs', 'foottrace', 'storyreel']);
  // Viz writes a record of its own kind, and foottrace does not read it: https://github.com/footprintjs/vizfootprint (README, limits)
  assert.deepEqual(ISLES.filter(({ reads }) => reads).map(({ id, reads }) => [id, reads]), [['foottrace', 'hcifootprint']]);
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

test('every moment can be drawn, in both directions, on a wide and on a high window', { skip: !existsSync(root + 'node_modules/three') && 'npm install' }, async () => {
  // a page without a screen
  const pen = new Proxy({}, { get: (_, name) => (name === 'measureText' ? (text) => ({ width: text.length * 38 }) : () => {}), set: () => true });
  globalThis.document = { createElement: () => ({ width: 0, height: 0, getContext: () => pen }) };
  const { Group, Matrix4, Mesh } = await import('three');
  const [matrix, nowhere] = [new Matrix4(), new Matrix4()];
  const { parts } = await import('../film/film.ts');
  for (const narrow of [false, true]) {
    const world = new Group();
    const { play, names } = parts(world, told, { narrow, many: 60 });
    const look = (t) => {
      play(t, 2 + t, 1);
      world.updateMatrixWorld(true);
      const seen = [];
      world.traverseVisible((one) => {
        assert.ok(one.matrixWorld.elements.every(Number.isFinite), `at ${t}`);
        // a print that nobody has put anywhere would lie in the middle, as large as a table
        if (one.isInstancedMesh) for (let i = 0; i < one.count; i += 1) { one.getMatrixAt(i, matrix); assert.ok(!matrix.equals(nowhere), `a lost print at ${t}`); }
        if (one instanceof Mesh) seen.push(one.matrixWorld.elements.map((each) => each.toFixed(4)).join());
      });
      return seen;
    };
    const moments = Array.from({ length: Math.ceil(T.end * 10) }, (_, i) => i / 10);
    const forward = moments.map(look);
    const back = [...moments].reverse().map(look).reverse();
    forward.forEach((seen, i) => assert.deepEqual(back[i], seen, `the picture at ${moments[i]} is another one on the way back`));
    for (const seen of forward) assert.ok(seen.length > 5);
    look(T.end);
    assert.deepEqual(names().map(({ id }) => id).sort(), [...Object.keys(MIDDLES), ...ISLES.map(({ id }) => id)].sort());
    assert.ok(names().every(({ there }) => there === 1));
    look(T.away - 0.1);
    assert.equal(names().length, 0);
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
