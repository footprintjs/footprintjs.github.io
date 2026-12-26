/* What the scripts do when a visitor scrolls, presses a button or turns the phone. There is no browser here: plain objects stand in for the page. */
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { SAYS, STOPS, T, WORDS } from '../film/script.ts';

const root = fileURLToPath(new URL('..', import.meta.url));
const needsThree = { skip: !existsSync(root + 'node_modules/three') && 'npm install' };

/** These names are there until the test ends. */
function standIn(t, names) {
  for (const [name, stands] of Object.entries(Object.getOwnPropertyDescriptors(names))) {
    const before = Object.getOwnPropertyDescriptor(globalThis, name);
    Object.defineProperty(globalThis, name, stands);
    t.after(() => { if (before) Object.defineProperty(globalThis, name, before); else delete globalThis[name]; });
  }
}
const near = (is, wanted, says) => assert.ok(Math.abs(is - wanted) < 1e-6, `${says}: ${is} and not ${wanted}`);

/** An element. `on` has what listens to it. */
function thing(more = {}) {
  const [says, names] = [new Map(), new Set()];
  return {
    on: {}, says, dataset: {}, style: { setProperty() {} }, clientWidth: 390, clientHeight: 780, offsetTop: 20, offsetHeight: 100, offsetLeft: 0, offsetWidth: 300,
    classList: { toggle: (name, on) => void (on ? names.add(name) : names.delete(name)), contains: (name) => names.has(name), add: (name) => void names.add(name) },
    setAttribute: (name, value) => void says.set(name, value), removeAttribute: (name) => void says.delete(name),
    addEventListener(name, act) { this.on[name] = act; }, ...more,
  };
}

/** What a computer says about motion. `says` changes it while the page is open. */
function motion(matches) {
  const calm = thing({ matches });
  return { calm, says: (now) => { calm.matches = now; calm.on.change(); }, matchMedia: (asks) => (asks.includes('reduced-motion') ? calm : thing({ matches: false })) };
}

test('one button stops all that moves by itself, and so does a computer that asks for less motion', async (t) => {
  const { says, matchMedia } = motion(false);
  const label = { textContent: '' };
  const [page, button] = [thing(), thing({ lastElementChild: label })];
  const one = { '.top': thing({ getBoundingClientRect: () => ({ bottom: 60 }) }) };
  const window = thing();
  standIn(t, {
    window, matchMedia, addEventListener: () => {}, innerHeight: 844, location: {}, navigator: {}, IntersectionObserver: class { observe() {} },
    document: { documentElement: page, querySelector: (name) => one[name], querySelectorAll: (name) => (name === '[data-play-pictures]' ? [button] : []), getElementById: (id) => (['theme', 'share-agent'].includes(id) ? thing() : null) },
  });
  await import('../home.js');
  const moves = () => [page.classList.contains('moves'), label.textContent];
  const [goes, stands] = [[true, 'Pause the pictures'], [false, 'Play the pictures']];
  assert.deepEqual(moves(), goes);
  button.on.click();
  assert.deepEqual(moves(), stands);
  button.on.click();
  assert.deepEqual(moves(), goes);
  says(true);
  assert.deepEqual(moves(), stands, 'the setting of the computer changes while the page is open');
  says(false);
  assert.deepEqual(moves(), goes);
  button.on.click();
  says(true);
  says(false);
  assert.deepEqual(moves(), stands, 'who has stopped the pictures starts them again');
});

/** The page of the story, as much of it as the film needs. `scroll` goes to a moment, and `rest` lets the time go on until nothing asks for another picture. */
async function filmPage(t, starts) {
  const { play } = await import('../film/play.ts');
  const long = 13380;
  let [at, now, next, drawn] = [starts, 0, undefined, undefined];
  const changes = [];
  const page = thing();
  page.classList.add('moves');
  const [cards, stops] = [[thing(), ...WORDS.map(() => thing())], STOPS.map(() => thing())];
  const one = { canvas: thing(), '.stage': thing({ offsetHeight: 780 }), '.parts': thing({ offsetTop: 700 }), '[data-told]': { textContent: '{}' } };
  const all = { '[data-say]': cards, '[data-stop]': stops, '[data-isle]': [] };
  const story = thing({ querySelector: (name) => one[name], querySelectorAll: (name) => all[name], getBoundingClientRect: () => ({ top: 60 - (at / T.end) * long, height: long + 780 }) });
  const window = thing();
  standIn(t, {
    window, document: thing({ documentElement: page, hidden: false }), innerWidth: 390, innerHeight: 844, devicePixelRatio: 1, matchMedia: () => thing({ matches: false }),
    ResizeObserver: class { observe() {} }, IntersectionObserver: class { observe() {} }, MutationObserver: class { constructor(act) { changes.push(act); } observe() {} },
    getComputedStyle: () => ({ top: '60px', getPropertyValue: () => '0' }), requestAnimationFrame: (act) => { next = act; return 1; },
  });
  play(story, () => ({ draw: (moment, clock, ink) => { drawn = { at: moment, clock, ink }; return []; }, resize() {}, night() {} }));
  const rest = (pictures = 3000) => { for (let i = 0; i < pictures && next; i++) { const act = next; next = undefined; now += 16; act(performance.now() + now); } return next === undefined; };
  const those = (list, is) => list.flatMap((one, i) => (is(one) ? [i] : []));
  return {
    rest, drawn: () => drawn, scroll: (to) => { at = to; window.on.scroll(); },
    moves: (on) => { page.classList.toggle('moves', on); for (const act of changes) act(); },
    marks: () => those(stops, ({ says }) => says.has('aria-current')), past: () => those(stops, ({ classList }) => classList.contains('past')), words: () => those(cards, ({ classList }) => classList.contains('on')),
  };
}

test('who stops the story sees the whole drawing, and the story still goes with the page', needsThree, async (t) => {
  const { drawn, marks, moves, rest, scroll, words } = await filmPage(t, 0);
  assert.equal(rest(50), false, 'it moves by itself');
  const { clock, ink } = drawn();
  assert.ok(clock > 0.5 && ink > 0 && ink < 0.5, 'the pen draws');
  moves(false);
  assert.equal(rest(5), true, 'then nothing asks for another picture');
  assert.deepEqual(drawn(), { at: 0, clock, ink: 1 });
  scroll(STOPS[6]);
  assert.equal(rest(), true);
  near(drawn().at, STOPS[6], 'it is at that moment');
  assert.deepEqual([drawn().clock, marks(), words()], [clock, [6], [6]]);
  moves(true);
  assert.equal(rest(50), false);
  assert.ok(drawn().clock > clock);
});

test('also between two parts, and after a jump, one mark says where we are', needsThree, async (t) => {
  const { marks, past, rest, scroll, words } = await filmPage(t, (SAYS[1][1] + SAYS[2][0]) / 2);
  rest(3);
  assert.deepEqual([marks(), words()], [[1], []]);
  scroll(STOPS[9]);
  rest(3);
  assert.deepEqual([marks(), past(), words()], [[9], [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], [9]]);
  scroll(0);
  rest(3);
  assert.deepEqual([marks(), past(), words()], [[0], [0], [0]]);
});

test('in an almost square window the things of the story stand where the eye looks', needsThree, async () => {
  const { eye, glide, NARROW, WIDE } = await import('../film/eye.ts');
  const { look, resize } = eye();
  for (const [width, height] of [[800, 790], [800, 800], [800, 810]]) {
    const room = { x: 0, y: 0, wide: width, tall: height };
    resize(width, height, [room, room, room]);
    for (const t of [3.2, 8.3, T.end]) {
      const { at, high } = look(t, 0, [0, 0]);
      assert.equal(high, width <= height);
      assert.deepEqual([at.x, at.y, at.z], [1, 2, 3].map((which) => glide(high ? NARROW : WIDE, t, which)));
    }
  }
});

test('nobody comes to a link that cannot be seen', () => {
  const css = readFileSync(root + 'board.css', 'utf8');
  assert.match(css, /\.flies \[data-ready\] \[data-say\]:not\(\.on\) a \{ visibility: hidden;/);
  assert.match(css, /\.isles a \{[^}]* visibility: hidden;/);
});

/** A page with a story of 15 windows, and text below it. In a wide window two cards stand side by side, and the header does not stay at the top. */
async function longPage(t) {
  const { keepPlace } = await import('../page/place.ts');
  t.mock.timers.enable({ apis: ['setTimeout'] });
  let [wide, tall, y, bar, opened] = [390, 844, 0, 0, 0];
  const on = {};
  const page = { get clientWidth() { return wide; } };
  /** Where everything stands in the page, and how high it is. A text needs more room in a narrow window. */
  const places = () => {
    const text = (signs) => (signs * 90) / wide;
    const [title, first, answer] = [60 + 15 * tall + 80, 48, text(900)];
    const cards = title + first + 20 + answer + opened + 400; // a drawing that nobody has named is before the cards
    const second = wide > tall ? cards : cards + text(1400) + 20;
    return { story: [60, 15 * tall], title: [title, first], first: [title + first + 20, answer], card: [cards, text(1400)], other: [second, 90 + text(1100)], inside: [second + 90, text(1100)] };
  };
  const line = (name) => ({
    name, contains: (other) => other.name === name || (name === 'other' && other.name === 'inside'), get offsetHeight() { return places()[name][1]; },
    getBoundingClientRect() { if (name === 'hidden') return { top: 0, bottom: 0, height: 0 }; const [top, height] = places()[name]; return { top: top - y, bottom: top + height - y, height }; },
  });
  const header = () => ({ bottom: wide > tall ? 60 - y : 60 });
  const edge = () => Math.max(0, header().bottom);
  /** How far the page goes until a line is over. The story is over when its end comes into the window. */
  const way = (name) => places()[name][1] - (name === 'story' ? tall + bar - edge() : 0);
  standIn(t, { document: { documentElement: page }, get innerHeight() { return tall + bar; }, addEventListener: (name, act) => { on[name] = act; }, scrollBy: ({ top }) => { y += top; } });
  keepPlace({ getBoundingClientRect: header }, line('story'), ['title', 'first', 'hidden', 'card', 'other', 'inside'].map(line));
  const scroll = (to) => { y = to; on.scroll(); };
  const above = (name) => y + edge() - places()[name][0];
  return {
    scroll, y: () => y,
    /** How many pixels of a line are above the edge: what is higher is under the header, or outside the window. */
    above,
    gone: (name) => above(name) / way(name),
    /** Goes to where a line has gone this part of its way, or is so many pixels below the edge, and stays there for a moment. */
    read(name, part, below = 0) { y = 9999; scroll(places()[name][0] + part * way(name) - below - edge()); t.mock.timers.tick(200); },
    turn(scrollsFirst) { [wide, tall] = [tall, wide]; if (scrollsFirst) scroll(y / 2); on.resize(); },
    hidesItsBar(by) { bar = by; on.resize(); },
    opens(high) { opened = high; },
  };
}

test('who turns the phone stays at the line they were reading', async (t) => {
  const { gone, read, turn, y } = await longPage(t);
  turn();
  assert.equal(y(), 0, 'at the top nothing changes');
  turn();
  for (const [name, part] of [['story', 0], ['story', 0.4], ['story', 0.999], ['story', 1.02], ['title', 0.5], ['first', 0.7], ['card', 0.2], ['inside', 0.6]]) {
    read(name, part);
    const before = y();
    turn();
    near(gone(name), part, name);
    assert.ok(name === 'story' && !part ? y() === before : Math.abs(y() - before) > 5, `${name}: the page has gone there`);
    turn();
    near(y(), before, `${name}, and back`);
    turn(true);
    near(gone(name), part, `${name}, in a browser that scrolls by itself first`);
    turn();
  }
});

test('of two cards side by side it is the first one, and between two lines it is the next one', async (t) => {
  const { above, gone, read, turn } = await longPage(t);
  turn(); // now the cards stand side by side
  read('card', 0.3);
  turn();
  near(gone('card'), 0.3, 'the first card');
  for (const [name, below] of [['title', 56], ['card', 300]]) { // who came by a link has the title there. Above the card is a drawing, and what is hidden is nowhere
    read(name, 0, below);
    turn();
    near(above(name), -below, `${name}, as far below the header as before`);
  }
});

test('the page never jumps because a phone hides its address bar', async (t) => {
  const { hidesItsBar, opens, read, scroll, y } = await longPage(t);
  read('card', 0.8);
  opens(300); // somebody opens an answer: everything below it goes down
  for (const [by, bar] of [[120, 90], [40, 0]]) {
    scroll(y() + by);
    const before = y();
    hidesItsBar(bar);
    assert.equal(y(), before);
  }
});
