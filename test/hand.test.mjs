/* Drawing by hand: the letters and lines of pictures/kit/hand.ts. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { closed, head, line, wide, written } from '../pictures/kit/hand.ts';

const places = (d) => [...d.matchAll(/(-?[\d.]+) (-?[\d.]+)/g)].map(([, x, y]) => [Number(x), Number(y)]);

test('a word has one stroke for each letter, in its order, with its middle at the place', () => {
  const strokes = written('Say no', [100, 50], 2);
  assert.equal(strokes.length, 5);
  assert.deepEqual(strokes.map(({ at }) => at[0]), strokes.map(({ at }) => at[0]).sort((a, b) => a - b));
  const xs = strokes.flatMap(({ d }) => places(d)).map(([x]) => x);
  assert.ok(Math.abs((Math.min(...xs) + Math.max(...xs)) / 2 - 100) < 2);
  assert.ok(Math.max(...xs) - Math.min(...xs) <= wide('Say no') * 2 + 0.1);
});

test('the same input gives the same drawing, so the built page does not change by itself', () => {
  assert.deepEqual(written('Pay back', [3, 4]), written('Pay back', [3, 4]));
  assert.equal(line([[0, 0], [90, 0]], 7), line([[0, 0], [90, 0]], 7));
});

test('a letter that nobody has drawn is an error, not a gap', () => {
  assert.throws(() => written('Zoo', [0, 0]), /does not know/);
});

test('a line begins and ends at its points and bends only a little', () => {
  const on = places(line([[0, 0], [90, 0]], 3, 1.5));
  assert.deepEqual([on[0], on.at(-1)], [[0, 0], [90, 0]]);
  for (const [, y] of on) assert.ok(Math.abs(y) <= 1.6);
});

test('a shape is closed: its line goes a little past the point where it began', () => {
  const corners = closed([[0, 0], [100, 0], [100, 60], [0, 60]]);
  assert.equal(corners.length, 6);
  assert.ok(Math.hypot(corners[4][0] - corners[0][0], corners[4][1] - corners[0][1]) < 2);
});

test('the tip of an arrow is where the arrow ends', () => {
  assert.deepEqual(places(head([0, 0], [40, 0]))[1], [40, 0]);
});
