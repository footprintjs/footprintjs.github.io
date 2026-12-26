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
    window, matchMedia, addEventListener: () => {}, scrollY: 0, innerHeight: 844, location: {}, navigator: {}, IntersectionObserver: class { observe() {} }, ResizeObserver: class { observe() {} },
    document: { documentElement: page, body: { appendChild: (one) => one }, createElement: () => thing(), querySelector: (name) => one[name], querySelectorAll: (name) => (name === '[data-play-pictures]' ? [button] : []), getElementById: (id) => (['theme', 'share-agent'].includes(id) ? thing() : null) },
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
  const one = { canvas: thing(), '.stage': thing({ offsetHeight: 780 }), '.parts': thing({ offsetTop: 700 }), '[data-stop-next]': thing(), '[data-told]': { textContent: '{}' } };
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
  /** The moment of the story to which a press leads. */
  const after = (pressed) => {
    let to;
    standIn(t, { scrollY: 0, scrollTo: ({ top }) => { to = top; } });
    pressed.on.click({ preventDefault() {} });
    return at + (to / long) * T.end;
  };
  const those = (list, is) => list.flatMap((one, i) => (is(one) ? [i] : []));
  return {
    rest, drawn: () => drawn, goesOn: () => after(one['[data-stop-next]']), goesTo: (i) => after(stops[i]), scroll: (to) => { at = to; window.on.scroll(); },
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

test('a stop leads to its own part of the story', needsThree, async (t) => {
  const { goesTo, rest, scroll } = await filmPage(t, 0);
  scroll(STOPS[2]);
  rest(3);
  STOPS.forEach((moment, i) => near(goesTo(i), moment, `stop ${i + 1}`));
});

test('the sign “Scroll” leads to the next part of the story', needsThree, async (t) => {
  const { goesOn, rest, scroll } = await filmPage(t, 0);
  rest(3);
  near(goesOn(), STOPS[1], 'from the beginning');
  scroll(STOPS[4]);
  rest(3);
  near(goesOn(), STOPS[5], 'from the middle');
  scroll(T.end);
  rest(3);
  near(goesOn(), STOPS.at(-1), 'and not past the end');
});

test('an island can be pressed above its name, but never over the name of another one', async () => {
  const { areaOf } = await import('../film/press.ts');
  const label = (x, y) => ({ x, y, wide: 100, tall: 24 });
  const me = label(200, 300);
  for (const [others, up, side, says] of [
    [[], 74, 0, 'nobody near'],
    [[label(200, 250)], 25, 0, 'a name right above it: to be narrower does not help'],
    [[label(200, 250), label(200, 180)], 25, 0, 'the nearest one counts'],
    [[label(290, 250)], 74, 25, 'a name above it, but at the side: the area is narrower and goes past it'],
    [[label(290, 230)], 45, 0, 'enough of the island is free'],
    [[label(200, 290)], 0, 0, 'the names lie over each other'],
    [[label(330, 250), label(200, 340), label(200, 100)], 74, 0, 'beside, below and far above'],
  ]) assert.deepEqual(areaOf(me, [me, ...others]), { up, side }, says);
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

/** A page with a story, and text below it. `flies`: the story is told in 3D, 15 windows long. Then its picture and words stand still in the window until it is over. */
async function longPage(t, { flies = true, starts = 0 } = {}) {
  const { keepPlace } = await import('../page/place.ts');
  /** The windows: how wide, how high while the address bar is there, how high without it, and how high the header is. In the low ones the header goes with the page. */
  const [upright, across, low, narrow] = [[390, 740, 844, 96], [844, 340, 390, 52], [844, 240, 240, 52], [620, 240, 240, 52]];
  let [window, y, answer, drawing] = [upright, starts, 0, 300];
  let room = upright[3]; // what the picture leaves for the header. It hears of a turn a little later
  let [address, slider] = [true, 0]; // the address bar of a phone is there, and how wide the scroll bar of a computer is
  let hangs = 0; // how far below its place the header is said to be
  const on = {};
  /** Where everything stands in the page, and how high it is. A text needs more room in a narrow window. */
  const places = () => {
    const [wide, tall] = window;
    const text = (signs) => (signs * 90) / wide;
    const story = flies ? 15 * tall : 100 + text(1200) + drawing;
    const [top, title] = [window[3], window[3] + story + 80];
    const first = title + 48 + 20;
    const cards = first + text(900) + answer + 400; // a drawing that nobody has named is before the cards
    const second = window === upright ? cards + text(1400) + 20 : cards; // in a wide window two cards stand side by side
    return {
      story: [top, story], words: [flies ? Math.min(y + 100, 20 + story - stage.offsetHeight) : 100 + wide / 4, text(1200)], title: [title, 48], first: [first, text(900)],
      card: [cards, text(1400)], other: [second, 90 + text(1100)], inside: [second + 90, text(1100)],
    };
  };
  const has = { story: ['words'], other: ['inside'] };
  const line = (name) => ({
    contains: (other) => other === lines[name] || !!has[name]?.some((one) => other === lines[one]),
    getBoundingClientRect() { if (name === 'hidden') return { top: 0, bottom: 0, height: 0 }; const [top, height] = places()[name]; return { top: top - y, bottom: top + height - y, height }; },
  });
  const lines = Object.fromEntries(['story', 'words', 'title', 'first', 'hidden', 'card', 'other', 'inside'].map((name) => [name, line(name)]));
  const stage = { parentElement: lines.story, get offsetHeight() { return window[2] - room; } };
  const header = () => ({ bottom: hangs + (window === low || window === narrow ? 52 - y : window[3]), height: window[3] });
  const edge = () => Math.max(0, header().bottom - hangs);
  /** What the rule puts into the page: as wide and as high as its style says, in the units of a browser. */
  const pane = {
    style: {},
    is(side) {
      const units = { '100%': window[0] - slider, '100vw': window[0], '100svh': window[1], '100vh': window[2], '100lvh': window[2], '100dvh': window[address ? 1 : 2] };
      return units[this.style.cssText.split(';').map((one) => one.split(':').map((part) => part.trim())).findLast(([name]) => name === side)?.[1]] ?? 0;
    },
    get offsetWidth() { return this.is('width'); }, get offsetHeight() { return this.is('height'); },
  };
  standIn(t, {
    document: { documentElement: { get clientWidth() { return window[0] - slider; } }, body: { appendChild: (one) => one }, createElement: () => pane },
    ResizeObserver: class { constructor(act) { this.act = act; } observe(one) { if (one === pane) on.sized = this.act; } },
    getComputedStyle: () => ({ top: `${room}px` }), addEventListener: (name, act) => { on[name] = act; }, get scrollY() { return y; },
    scrollBy({ top, behavior }) { assert.equal(behavior, 'instant'); y = Math.max(0, y + top); },
  });
  keepPlace({ getBoundingClientRect: header }, Object.values(lines), () => (flies ? stage : null));
  /** How far the page goes until a line is over. The story in 3D is over when its end comes to the end of the window. */
  const way = (name) => places()[name][1] - (flies && name === 'story' ? window[2] - edge() : 0);
  const above = (name) => y + edge() - places()[name][0];
  const scroll = (to) => { y = to; on.scroll(); };
  /** A browser tells first that the window has another size, and then that the page has gone somewhere. */
  const gets = (next) => { window = next; on.resize(); on.scroll(); room = window[3]; };
  return {
    scroll, y: () => y,
    /** How many pixels of a line are above the edge: what is higher is under the header, or outside the window. */
    above,
    gone: (name) => above(name) / way(name),
    /** Goes to where a line has gone this part of its way, or is so many pixels below the edge. */
    read(name, part, below = 0) { scroll(places()[name][0] + part * way(name) - below - edge()); },
    turn(goesFirst) { const next = window === upright ? across : upright; if (goesFirst) { window = next; scroll(y / 2); } gets(next); },
    getsLow() { gets(low); },
    getsNarrow() { gets(narrow); },
    /** Safari can be wide already and not low yet. It says nothing when it is. */
    turnsInTwoSteps() { const next = window === upright ? across : upright; gets([next[0], ...window.slice(1)]); window = next; room = next[3]; on.sized?.(); },
    /** The page can be too short now for where the reader was. Safari then goes up, and says for a moment that the header is as far below the window. */
    turnsAtTheEnd() { const to = 9000; hangs = y - to; y = to; window = window === upright ? across : upright; on.resize(); hangs = 0; on.scroll(); room = window[3]; },
    /** A finger moves the page, and the address bar goes or comes. The browser tells of the bar first. */
    hidesItsBar(by) { y += by; address = !address; on.resize(); on.scroll(); },
    /** A computer: the scroll bar goes while the search is open, and nobody tells. Then a result leads to a line. */
    finds(name) { slider = 0; y = places()[name][0] - edge() - 24; on.scroll(); slider = 15; on.scroll(); },
    hasScrollBar() { slider = 15; assert.match(pane.style.cssText, /position: fixed;/, 'it is as wide as the page and its scroll bar, so it must not make the page wider'); },
    opens(high) { answer = high; },
    stops() { drawing = 900; }, // without 3D all words of the drawn story are there then
  };
}

test('who turns the phone stays at the line they were reading, and is where they were when they turn it back', async (t) => {
  const { gone, read, turn, y } = await longPage(t);
  for (const [name, part] of [['story', 0.03], ['story', 0.4], ['story', 0.999], ['story', 1.02], ['title', 0.5], ['first', 0.7], ['card', 0.2], ['inside', 0.6], ['inside', 0.1]]) {
    read(name, part); // and turns it at once: the page may still move
    const before = y();
    turn();
    near(gone(name), part, name);
    assert.ok(Math.abs(y() - before) > 5, `${name}: the page has gone there`);
    turn();
    near(y(), before, `${name}, and back`);
    turn(true);
    near(gone(name), part, `${name}, in a browser that scrolls by itself first`);
    turn();
    near(y(), before, `${name}, and back once more`);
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

test('the words of a story that is not told in 3D are lines like all others', async (t) => {
  const { gone, read, turn, y } = await longPage(t, { flies: false });
  read('words', 0.5);
  const before = y();
  turn();
  near(gone('words'), 0.5, 'its words');
  turn();
  near(y(), before, 'and back');
});

test('a window that only gets lower or narrower keeps the place too, and so does a page that is loaded again', async (t) => {
  const { getsLow, getsNarrow, gone, turn, y } = await longPage(t, { starts: 11400 });
  const before = gone('first');
  assert.ok(before > 0.1 && before < 0.9);
  turn(); // nobody has scrolled yet
  near(gone('first'), before, 'loaded again');
  const high = y();
  getsLow();
  near(gone('first'), before, 'lower');
  assert.ok(high - y() > 1000, 'the story is shorter now');
  getsNarrow();
  near(gone('first'), before, 'narrower');
});

test('who reads on a little after a turn stays at the new line, and not at the one before', async (t) => {
  const { gone, read, scroll, turn, y } = await longPage(t);
  read('first', 0.2);
  turn();
  scroll(y() + 3);
  const part = gone('first');
  turn();
  near(gone('first'), part, 'the new line');
});

test('a browser that turns in two steps ends at the same line', async (t) => {
  const { gone, read, turnsInTwoSteps, y } = await longPage(t);
  for (const [name, part] of [['story', 0.4], ['first', 0.7], ['card', 0.2]]) {
    read(name, part);
    const before = y();
    turnsInTwoSteps();
    near(gone(name), part, name);
    turnsInTwoSteps();
    near(y(), before, `${name}, and back`);
  }
});

test('a browser that says for a moment that the header is far down goes to the same line', async (t) => {
  const { gone, read, turn, turnsAtTheEnd, y } = await longPage(t);
  read('card', 0.6);
  const before = y();
  assert.ok(before > 9500, 'the page goes up a lot');
  turnsAtTheEnd();
  near(gone('card'), 0.6, 'the card');
  turn();
  near(y(), before, 'and back');
});

test('a result of the search leads to its line, also when the scroll bar goes while the search is open', async (t) => {
  const { above, finds, hasScrollBar, read } = await longPage(t);
  hasScrollBar();
  for (const name of ['title', 'card', 'inside']) {
    read('other', 0.9);
    finds(name);
    near(above(name), -24, name);
  }
});

test('at the top of the page nothing moves, whatever the first line does', async (t) => {
  for (const flies of [true, false]) {
    const { scroll, turn, y } = await longPage(t, { flies });
    for (let i = 0; i < 4; i++) { turn(i > 1); assert.equal(y(), 0); }
    scroll(400);
    scroll(0);
    turn();
    assert.equal(y(), 0);
  }
});

test('the page never moves by itself when nobody has turned the phone', async (t) => {
  for (const flies of [true, false]) {
    const { hidesItsBar, opens, read, stops, y } = await longPage(t, { flies });
    for (const [name, part] of [['story', 0.3], ['card', 0.8]]) {
      read(name, part);
      for (const does of [() => opens(300), stops, () => opens(0)]) { // an answer opens, the pictures stop: everything below goes somewhere else
        does();
        for (const by of [120, 40, 0]) {
          const to = y() + by;
          hidesItsBar(by);
          assert.equal(y(), to, name);
        }
      }
    }
  }
});

test('the page gives all its lines, and its story as one piece only while it is told in 3D', async (t) => {
  const [page, pane] = [thing(), thing()]; // the second one measures the window
  const [went, on] = [[], {}];
  let [turned, y] = [false, 600];
  const turns = (to) => { turned = to; pane.offsetWidth = to ? 844 : 390; on.resize(); };
  /** What stands on the page, by the names that home.js asks for: where it is, and where it is after a turn. */
  const at = (is, before, after, more = {}) => ({ is, contains(other) { return other === this || other.in === this; }, getBoundingClientRect() { const [top, height] = turned ? after : before; return { top, height, bottom: top + height }; }, ...more });
  const stage = { offsetHeight: 780 };
  const story = at('#story', [-540, 12780], [-540, 6780], { querySelector: (name) => (name === '.stage' ? stage : null) });
  stage.parentElement = story;
  const words = ['h1', 'p'].map((is, i) => at(is, [-30 + 80 * i, 70], [-23 + 80 * i, 70], { in: story }));
  const below = ['h2', 'h3', 'p', 'li', 'dt', 'dd', 'table', 'pre', '[role=img]'].map((is) => at(is, [9000, 40], [9000, 40]));
  const asked = ([, names] = []) => [story, ...words, ...below].filter(({ is }) => names?.split(', ').includes(is));
  let lines;
  standIn(t, {
    window: thing(), matchMedia: motion(false).matchMedia, addEventListener: (name, act) => { on[name] = act; }, innerHeight: 844, location: {}, navigator: {}, IntersectionObserver: class { observe() {} }, ResizeObserver: class { observe() {} },
    getComputedStyle: () => ({ top: '60px' }), get scrollY() { return y; }, scrollBy: ({ top }) => went.push(Math.round(top)),
    document: {
      documentElement: page, body: { appendChild: (one) => one }, createElement: () => pane,
      querySelector: (name) => (name === '.top' ? at('.top', [0, 60], [0, 60]) : null), getElementById: (id) => (id === 'story' ? story : ['theme', 'share-agent'].includes(id) ? thing() : null),
      querySelectorAll: (names) => { const found = asked(/^:is\(main, \.end\) :is\((.+)\)$/.exec(names) ?? []); if (found.length) lines = found; return found; },
    },
  });
  await import('../home.js?lines');
  assert.deepEqual(lines, [story, ...words, ...below]);
  for (const [flies, goes, says] of [[false, 7, 'the second line of the words'], [true, -300, 'a story in 3D that is half as long now']]) {
    page.classList.toggle('flies', flies); // only now: when the script began, there was no 3D to load
    turns(false);
    y += 100; // somebody scrolls
    on.scroll();
    turns(true);
    assert.equal(went.at(-1), goes, says);
  }
});
