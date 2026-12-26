/**
 * Marker strokes for a world in 3D. The paths come from pictures/kit/hand.ts, the same hand as on the rest of the page. Here they
 * become flat ribbons that can be drawn little by little, and it is known where the pen is at each moment.
 */
import { clamp } from './math.ts';

export type Spot = readonly [x: number, y: number];
/** One path, its colour and how wide the marker is. */
export interface Line { readonly d: string; readonly color: string; readonly wide: number }

const NUMBERS = /-?(?:\d+\.?\d*|\.\d+)/g;
/** The points along a path that has only M, L and C in it. Each M begins a new list. */
export function along(d: string, fine = 7): Spot[][] {
  const lists: [number, number][][] = [];
  for (const [, kind, rest] of d.matchAll(/([A-Za-z])([^A-Za-z]*)/g)) {
    const n = (rest!.match(NUMBERS) ?? []).map(Number);
    if (kind === 'M') { lists.push([[n[0]!, n[1]!]]); continue; }
    const now = lists.at(-1)!;
    if (kind === 'L') for (let i = 0; i < n.length; i += 2) now.push([n[i]!, n[i + 1]!]);
    else if (kind === 'C') {
      for (let i = 0; i < n.length; i += 6) {
        const [ax, ay] = now.at(-1)!;
        const [bx, by, cx, cy, dx, dy] = n.slice(i, i + 6) as [number, number, number, number, number, number];
        for (let k = 1; k <= fine; k += 1) {
          const u = k / fine;
          const v = 1 - u;
          const [p, q, r, s] = [v * v * v, 3 * v * v * u, 3 * v * u * u, u * u * u];
          now.push([p * ax + q * bx + r * cx + s * dx, p * ay + q * by + r * cy + s * dy]);
        }
      }
    } else throw new Error(`strokes.ts does not know "${kind}" in a path.`);
  }
  return lists;
}

/** Flat ribbons, in the order in which they are drawn. */
export interface Ribbons {
  readonly position: Float32Array;
  readonly color: Float32Array;
  readonly index: Uint32Array;
  /** How many numbers of `index` there are when this part of everything is drawn. */
  upTo(much: number): number;
  /** Where the pen is then, and whether it is in the air. */
  pen(much: number): { readonly x: number; readonly y: number; readonly up: boolean };
}
/** A way in the air takes less time than a line. */
const AIR = 0.45;
const ROUND = 7;

/** `to` says where a point of the drawing is, in the units of the world, and `size` how large one unit of the drawing is there. */
export function ribbons(lines: readonly Line[], to: (spot: Spot) => Spot = (spot) => spot, size = 1): Ribbons {
  const [position, color, index]: [number[], number[], number[]] = [[], [], []];
  const parts: { until: number; index: number; from: Spot; to: Spot; up: boolean }[] = [];
  let long = 0;
  let last: Spot | undefined;
  const goes = (a: Spot, b: Spot, up: boolean) => { long += Math.hypot(b[0] - a[0], b[1] - a[1]) * (up ? AIR : 1); parts.push({ until: long, index: index.length, from: a, to: b, up }); };

  for (const { d, color: ink, wide } of lines) {
    const value = parseInt(ink.slice(1), 16);
    const rgb = [value >> 16, (value >> 8) & 255, value & 255].map((each) => ((each / 255 + 0.055) / 1.055) ** 2.4) as [number, number, number];
    const add = (x: number, y: number) => { position.push(x, y, 0); color.push(...rgb); return position.length / 3 - 1; };
    for (const list of along(d)) {
      const points = list.map(to);
      if (last) goes(last, points[0]!, true);
      const r = (wide * size) / 2;
      /** A round end, or a corner. */
      const dot = ([x, y]: Spot) => {
        const middle = add(x, y);
        const edge = Array.from({ length: ROUND }, (_, i) => add(x + Math.cos((i / ROUND) * Math.PI * 2) * r, y + Math.sin((i / ROUND) * Math.PI * 2) * r));
        edge.forEach((each, i) => index.push(middle, each, edge[(i + 1) % ROUND]!));
      };
      const way = (i: number) => { const [a, b] = [points[i]!, points[i + 1]!]; const far = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / far, (b[1] - a[1]) / far] as const; };
      dot(points[0]!);
      let sides: [number, number] | undefined;
      for (let i = 0; i < points.length - 1; i += 1) {
        const [ux, uy] = way(i);
        const [a, b] = [points[i]!, points[i + 1]!];
        const next = i + 2 < points.length ? way(i + 1) : undefined;
        const smooth = !!next && ux * next[0] + uy * next[1] > 0.86;
        const [nx, ny] = smooth ? [ux + next[0], uy + next[1]].map((each) => each / Math.hypot(ux + next[0], uy + next[1])) as [number, number] : [ux, uy];
        // a marker is never quite even
        const own = r * (1 + 0.16 * Math.sin(long / size / 5 + i));
        sides ??= [add(a[0] - uy * r, a[1] + ux * r), add(a[0] + uy * r, a[1] - ux * r)];
        const ends: [number, number] = [add(b[0] - ny * own, b[1] + nx * own), add(b[0] + ny * own, b[1] - nx * own)];
        index.push(sides[0], sides[1], ends[0], sides[1], ends[1], ends[0]);
        if (!smooth) dot(b);
        sides = smooth ? ends : undefined;
        goes(a, b, false);
      }
      last = points.at(-1)!;
    }
  }
  const find = (much: number) => {
    const at = clamp(much) * long;
    let [low, high] = [0, parts.length - 1];
    while (low < high) { const middle = (low + high) >> 1; if (parts[middle]!.until < at) low = middle + 1; else high = middle; }
    return { at, n: low };
  };
  return {
    position: Float32Array.from(position), color: Float32Array.from(color), index: Uint32Array.from(index),
    upTo(much) { if (much <= 0) return 0; if (much >= 1) return index.length; return parts[find(much).n]!.index; },
    pen(much) {
      const { at, n } = find(much);
      const part = parts[n]!;
      const before = n ? parts[n - 1]!.until : 0;
      const u = part.until > before ? (at - before) / (part.until - before) : 1;
      return { x: part.from[0] + (part.to[0] - part.from[0]) * u, y: part.from[1] + (part.to[1] - part.from[1]) * u, up: part.up };
    },
  };
}
