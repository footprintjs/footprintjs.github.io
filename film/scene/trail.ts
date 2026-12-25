/**
 * The other way to work. Here nobody drew a plan, so there is no board: only a clearing, and the prints of whoever walked over it.
 * A person and an agent go where they like. They turn round, and they try another way.
 */
import { CatmullRomCurve3, Group, Mesh, Shape, ShapeGeometry, Vector2, Vector3, type Object3D } from 'three';
import { INK, box, drawn, draws, paint, put, rod, size, solid, weld } from '../ink.ts';
import { ease, win } from '../math.ts';
import type { Spot } from '../strokes.ts';
import { FLOOR } from './floor.ts';
import { prints, stepsAlong } from './feet.ts';

const [ROUND, DEEP] = [4.5, 3.05] as const;
const EDGE = Array.from({ length: 49 }, (_, i): Spot => { const a = (i / 48) * Math.PI * 2; const r = 1 + 0.045 * Math.sin(a * 3 + 0.7) + 0.03 * Math.sin(a * 5); return [Math.cos(a) * ROUND * r, Math.sin(a) * DEEP * r]; });
/** How far the edge is from the middle, on this side of it. */
export const edge = (ux: number, uz: number) => 0.94 / Math.hypot(ux / ROUND, uz / DEEP);
/** Where they went, seen from above. The person comes first, and the agent goes on from there. */
const WALKS = [
  { color: '#2d66d8', from: 0, way: [[-3.9, -0.9], [-2.6, 1.2], [-0.9, 1.7], [0.1, 0.4], [-0.9, -0.8], [-2.1, -0.2], [-1.2, 1], [1.2, 1.5], [2.3, 0.7]] },
  { color: '#d8452e', from: 0.1, way: [[3.5, 1.3], [2.6, -0.4], [1.1, -1.7], [-0.6, -2.1], [-2.4, -1.7]] },
] as const;
/** What they stopped at: small signs, and no lines between them. */
const STOPS: readonly (readonly [x: number, z: number, color: string])[] = [[-1.9, 1.75, '#17898a'], [0.95, 0.35, '#8156dc'], [3.2, 0.2, '#ffc83a'], [-2.7, -0.95, '#17898a']];

/** Returns what shows it: how long it is there, in parts of the story. */
export function trail(to: Object3D, [x, z]: Spot): (t: number) => void {
  const all = put(to, new Group(), [x, 0, z]);
  const flat = put(all, new Group());
  flat.rotation.x = -Math.PI / 2;
  // the roads lead into it, so it has their colour and lies on their edges
  const ground = put(flat, new Mesh(new ShapeGeometry(new Shape(EDGE.map(([a, b]) => new Vector2(a, b)))), FLOOR.road), [0, 0, 0.026]);
  const line = drawn(flat, [{ d: EDGE.map(([a, b], i) => `${i ? 'L' : 'M'}${a.toFixed(3)} ${b.toFixed(3)}`).join(''), color: INK, wide: 0.11 }], [0, 0, 0.034], { ink: FLOOR.ink, place: ([a, b]) => [a, b] });
  const walks = WALKS.map(({ color, from, way }) => {
    const curve = new CatmullRomCurve3(way.map(([a, b]) => new Vector3(a, b, 0)), false, 'catmullrom', 0.5);
    const { steps, long } = stepsAlong(curve.getSpacedPoints(90).map((p): Spot => [p.x, p.y]), 0.62, 0.17);
    return { set: prints(flat, steps, 0.6, color, 0.05), long, from };
  });
  const signs = STOPS.map(([a, b, color]) => {
    const one = put(all, new Group(), [a, 0, b]);
    solid(one, rod(0.05, 0.9, { fine: 8 }), paint(INK), [0, 0.45, 0], { line: 0 });
    solid(one, box(0.85, 0.5, 0.1, 0.1), color, [0, 1.05, 0]);
    return weld(one);
  });
  return (t) => {
    all.visible = t > 0;
    if (!all.visible) return;
    const there = ease.inOut(win(0, 0.14, t));
    size(ground, there);
    draws(line, there);
    for (const { set, long, from } of walks) set(({ far }) => (far < long * win(0.06 + from, 0.3 + from, t) ? 1 : 0));
    signs.forEach((one, i) => size(one, ease.back(win(0.08 + i * 0.03, 0.18 + i * 0.03, t))));
  };
}
