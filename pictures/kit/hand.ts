/**
 * Drawing by hand: letters of one stroke, and lines that are not quite straight. It gives paths, so they can be drawn
 * stroke by stroke, and they look the same on every device. No font is needed. The same input gives the same drawing.
 */

/** Each letter: how wide it is, and its strokes. It stands on y = 0, a capital is 10 high, a small letter 6. */
const LETTERS: Readonly<Record<string, readonly [wide: number, strokes: string]>> = {
  a: [7, 'M5 -5.2C3.6 -6.6 .4 -6 .4 -2.8C.4 .4 3.8 .6 5 -2.2M5.2 -6L5.3 -1.4C5.3 -.2 6 0 6.6 -.4'],
  b: [6.6, 'M.8 -10L.7 0M.8 -3.4C1.4 -6.4 5.4 -6.8 5.5 -3.2C5.6 .4 1.6 .8 .7 -1.6'],
  c: [6, 'M5 -5C3.4 -6.8 .4 -5.6 .4 -2.8C.4 .2 3.4 .6 5.2 -1'],
  d: [7, 'M5.2 -4.4C3.8 -6.6 .4 -5.6 .4 -2.6C.4 .4 4 .6 5.2 -2.4M5.3 -10L5.3 -1.2C5.3 -.2 5.9 0 6.5 -.3'],
  e: [6, 'M.6 -3.2L5 -3.6C5.2 -6.6 .4 -6.8 .4 -2.8C.4 .4 3.6 .6 5.2 -1.2'],
  f: [4.6, 'M4.6 -9.4C3 -10.6 1.9 -9.6 1.9 -7.6L1.9 0M.2 -5.8L4 -6'],
  g: [6.6, 'M5.2 -4.4C3.8 -6.6 .4 -5.8 .4 -2.8C.4 .2 4 .4 5.2 -2.4M5.3 -6L5.2 1.4C5 4 1.6 4 .7 2.5'],
  h: [6.2, 'M.8 -10L.7 0M.7 -3.8C1.6 -6.4 5 -6.8 5 -3.8L5 0'],
  i: [2.2, 'M.8 -6L.8 0M.8 -8.7L.9 -8.2'],
  j: [3, 'M2 -6L2 1.6C1.9 3.4 .7 3.7 -.2 3M2 -8.7L2.1 -8.2'],
  k: [5.8, 'M.8 -10L.7 0M4.8 -6.2L.9 -2.8L5 0'],
  l: [2.6, 'M.9 -10L.9 -1.2C.9 -.2 1.5 0 2.2 -.3'],
  m: [9, 'M.7 -6L.7 0M.7 -4C1.6 -6.4 4.2 -6.8 4.2 -4L4.2 0M4.2 -4C5 -6.4 7.8 -6.8 7.8 -4L7.8 0'],
  n: [6.2, 'M.7 -6L.7 0M.7 -3.8C1.6 -6.4 5 -6.8 5 -3.8L5 0'],
  o: [6.6, 'M3.2 -6.1C-.4 -6.2 -.4 .1 3 .1C6.6 .1 6.4 -6.2 2.8 -6.1'],
  p: [6.6, 'M.7 -6L.7 3.4M.7 -3.6C1.4 -6.6 5.4 -6.8 5.5 -3.2C5.6 .4 1.6 .8 .7 -1.4'],
  q: [7, 'M5.2 -4.4C3.8 -6.6 .4 -5.8 .4 -2.8C.4 .2 4 .4 5.2 -2.4M5.3 -6L5.3 3.4L6.7 2.4'],
  r: [4.6, 'M.7 -6L.7 0M.7 -3.6C1.3 -5.6 2.6 -6.4 4.2 -5.8'],
  s: [5.4, 'M4.5 -5.3C3.2 -6.6 .7 -6.2 .7 -4.6C.7 -2.6 4.7 -3.4 4.7 -1.5C4.7 .4 1.6 .6 .3 -.9'],
  t: [4.7, 'M2 -8.6L2 -1.4C2 0 3.2 .3 4.2 -.4M.2 -5.9L4 -6.1'],
  u: [6.8, 'M.7 -6L.7 -2.4C.7 .6 4.2 .6 5 -2.2M5 -6L5 -1.2C5 -.1 5.7 0 6.2 -.3'],
  v: [6, 'M.5 -6L3 0L5.6 -6'],
  w: [8.4, 'M.4 -6L2.2 0L4 -5L5.8 0L7.6 -6'],
  x: [5.6, 'M.5 -6L5 0M4.9 -6.1L.4 .1'],
  y: [6, 'M.6 -6L3.2 -.4M5.6 -6L2.2 2.6C1.8 3.5 1.2 3.7 .4 3.4'],
  z: [5.7, 'M.6 -5.9L5 -6L.5 0L5.2 -.2'],
  A: [7.8, 'M.3 0L3.9 -10L7.4 0M1.6 -3.4L6.1 -3.6'],
  B: [6.7, 'M.9 0L.9 -10M.2 -9.7C3.6 -11 5.8 -9.8 5.6 -7.7C5.4 -5.8 3.2 -5.3 .9 -5.3C4.4 -5.6 6.4 -4.6 6.2 -2.6C6 .3 3 .3 .4 -.1'],
  C: [7.4, 'M6.6 -8.2C4.6 -11.2 .5 -9.8 .5 -4.8C.5 .4 4.6 1 6.9 -1.6'],
  D: [7.5, 'M1 0L1 -10M.2 -9.8C4.6 -10.8 7 -8.4 7 -5C7 -1.4 4.2 .4 .4 -.1'],
  E: [6, 'M5.6 -10L.9 -9.9L.9 0L5.8 -.2M.9 -5.2L4.8 -5.4'],
  F: [6.2, 'M.9 0L.9 -10L6 -10.2M.9 -5.4L5 -5.6'],
  G: [7.6, 'M6.8 -8.4C4.8 -11 .5 -9.6 .5 -4.8C.5 .6 6 1.2 6.9 -3L4.2 -3.2'],
  H: [7.4, 'M.9 -10L.9 0M6.5 -10L6.5 0M.9 -5L6.5 -5.2'],
  I: [3.8, 'M.2 -10L3 -10M1.6 -10L1.6 0M.2 0L3 0'],
  K: [6.6, 'M.9 -10L.9 0M6 -10L.9 -4.4M2.6 -5.6L6.3 0'],
  L: [5.6, 'M.9 -10L.9 0L5.5 -.2'],
  M: [8.8, 'M.8 0L1.2 -10L4.4 -3.4L7.6 -10L8 0'],
  N: [7.5, 'M.9 0L.9 -10L6.6 0L6.6 -10'],
  O: [8.2, 'M4.2 -10C-.6 -10 -.6 .1 4 .1C8.6 .1 8.4 -10 3.8 -10'],
  Q: [8.4, 'M4.2 -10C-.6 -10 -.6 .1 4 .1C8.6 .1 8.4 -10 3.8 -10M5 -2.6L7.8 .6'],
  P: [6.6, 'M.9 0L.9 -10M.2 -9.6C3.8 -11.2 6.4 -9.8 6.2 -7.4C6 -5 3.2 -4.4 .9 -4.6'],
  R: [7, 'M.8 0L.9 -10M.2 -9.6C3.6 -11 6.4 -10 6.2 -7.6C6 -5.4 3.4 -4.8 .9 -4.8M2.8 -4.8L6.6 0'],
  S: [6.8, 'M5.8 -8.6C4.2 -10.8 .7 -10.2 .8 -7.6C.9 -5 6.2 -5.6 6.2 -2.6C6.2 .6 1.8 .8 .3 -1.6'],
  T: [6.6, 'M.2 -9.9L6.4 -10.1M3.3 -10L3.3 0'],
  U: [7.4, 'M.9 -10L.9 -3.4C1 1.2 6.4 1.2 6.500 -3.2L6.500 -10'],
  V: [7.2, 'M.3 -10L3.6 0L6.9 -10'],
  W: [10.2, 'M.3 -10L2.7 0L5.1 -7L7.5 0L9.9 -10'],
  Y: [6.8, 'M.4 -10L3.5 -5.2M6.5 -10L3.4 -5L3.3 0'],
  0: [6.6, 'M3.2 -10C-.4 -9.8 -.4 0 3 0C6.6 0 6.4 -10 2.8 -10'],
  1: [4.6, 'M.4 -7.8L2.8 -10L2.7 0'],
  3: [6.2, 'M.6 -9.4C2.6 -11 5.4 -9.8 5 -7.6C4.7 -6 2.8 -5.5 2 -5.5C4.2 -5.6 5.8 -4.4 5.5 -2.4C5.1 .4 1.8 .6 .3 -1'],
  5: [6.2, 'M5.4 -10L1.1 -9.8L.8 -5.6C3.6 -7 5.8 -5.4 5.6 -2.9C5.3 .4 1.8 .7 .3 -1.1'],
  '.': [1.8, 'M.8 -.4L.9 0'],
  ',': [2, 'M1.2 -.6L.5 1.5'],
  ':': [1.8, 'M.8 -5L.9 -4.6M.8 -.5L.9 -.1'],
  '’': [1.8, 'M1.2 -10L.7 -8'],
  '?': [5.6, 'M.4 -8C.6 -10.8 5 -10.8 5 -8C5 -6 2.6 -5.6 2.6 -3M2.6 -.5L2.7 -.1'],
};
const [SPACE, GAP] = [3.6, 1.1];

export type Spot = readonly [x: number, y: number];
const n = (value: number) => String(Math.round(value * 10) / 10);
/** A small number between -1 and 1 that is always the same for the same place. */
const shake = (seed: number) => { const wave = Math.sin(seed * 127.1 + 11.7) * 43758.5453; return (wave - Math.floor(wave)) * 2 - 1; };

/** One stroke or letter: its path, and where the pen is on it. */
export interface Stroke { readonly d: string; readonly at: Spot }

export const wide = (text: string): number => [...text].reduce((sum, letter) => sum + (letter === ' ' ? SPACE : LETTERS[letter]?.[0] ?? NaN) + GAP, -GAP);

/** A word, letter by letter, with its middle at a place. A letter that nobody has drawn yet is an error. */
export function written(text: string, [x, y]: Spot, size = 1): Stroke[] {
  let left = x - (wide(text) * size) / 2;
  if (Number.isNaN(left)) throw new Error(`"${text}" has a letter that hand.ts does not know.`);
  return [...text].flatMap((letter, i) => {
    const [from, [far, strokes]] = [left, letter === ' ' ? [SPACE, ''] as const : LETTERS[letter]!];
    left += (far + GAP) * size;
    if (!strokes) return [];
    const up = shake(i + x) * 0.35;
    const d = strokes.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, a, b) => `${n(from + Number(a) * size)} ${n(y + (Number(b) + up) * size)}`);
    return [{ d, at: [from + (far * size) / 2, y - 3 * size] as const }];
  });
}

/** A line through these points, drawn by hand: each part bends a little. */
export function line(points: readonly Spot[], seed = 1, bend = 1.5): string {
  return points.slice(1).reduce((d, [bx, by], i) => {
    const [ax, ay] = points[i]!;
    const long = Math.hypot(bx - ax, by - ay) || 1;
    const [ux, uy] = [(by - ay) / long, (ax - bx) / long];
    const [one, two] = [shake(seed + i) * bend, shake(seed + i + 50) * bend];
    return `${d}C${n(ax + (bx - ax) / 3 + ux * one)} ${n(ay + (by - ay) / 3 + uy * one)} ${n(ax + ((bx - ax) * 2) / 3 + ux * two)} ${n(ay + ((by - ay) * 2) / 3 + uy * two)} ${n(bx)} ${n(by)}`;
  }, `M${n(points[0]![0])} ${n(points[0]![1])}`);
}

/** The corners of a shape as somebody draws them: not quite in their places, and a little further than the beginning. */
export function closed(corners: readonly Spot[], seed = 1): Spot[] {
  const off = corners.map(([x, y], i) => [x + shake(seed * 3 + i) * 1.6, y + shake(seed * 5 + i) * 1.6] as const);
  const [[ax, ay], [bx, by]] = [off[0]!, off[1]!];
  return [...off, [ax + 1, ay - 1], [ax + (bx - ax) * 0.06, ay + (by - ay) * 0.06 - 1.5]];
}

/** The two short strokes at the end of an arrow. */
export function head([ax, ay]: Spot, [bx, by]: Spot, size = 9): string {
  const angle = Math.atan2(by - ay, bx - ax);
  const side = (turn: number) => `${n(bx - Math.cos(angle + turn) * size)} ${n(by - Math.sin(angle + turn) * size)}`;
  return `M${side(0.55)}L${n(bx)} ${n(by)}L${side(-0.5)}`;
}
