/** Blocks with a name on them, which a run or a person can stand on, and the green way back from one to another. */
import { Group, Shape, type Mesh, type MeshBasicMaterial, type MeshToonMaterial, type Object3D } from 'three';
import { wide, written } from '../../pictures/kit/hand.ts';
import { BLUE, box, cut, drawn, oneInk, own, put, solid, tube } from '../ink.ts';
import { ease, lerp, win } from '../math.ts';
import type { Line, Spot } from '../strokes.ts';

export const FOUND = '#1fb573';
export const PALE = '#c6d1ea';
export interface Block { readonly one: Group; readonly color: MeshToonMaterial; readonly ink: MeshBasicMaterial }
/** `size`: across, deep, and up. `asks`: a decision has four corners, and half of its size is given. `unit`: how large the letters are drawn. */
export function block(to: Object3D, name: string, [x, y]: Spot, { size: [w, d, up], asks, unit }: { readonly size: readonly [number, number, number]; readonly asks?: Spot; readonly unit: number }): Block {
  const one = put(to, new Group(), [x, y, 0.03]);
  const color = own(BLUE);
  solid(one, asks ? cut(new Shape().moveTo(0, asks[1]).lineTo(-asks[0], 0).lineTo(0, -asks[1]).lineTo(asks[0], 0), up) : box(w, d, up, 0.14), color, [0, 0, up / 2], { line: 0.05 });
  const ink = oneInk('#ffffff');
  const parts = name.split(' ');
  const letter = Math.min(1.55, ...parts.map((part) => (asks ? 68 : 92) / wide(part)));
  drawn(one, parts.flatMap((part, k) => written(part, [0, (k - (parts.length - 1) / 2) * 21 + 5 * letter], letter).map(({ d: path }): Line => ({ d: path, color: '#ffffff', wide: 3.1 }))), [0, 0, up + 0.025], { size: unit, ink });
  return { one, color, ink };
}

/** Where the way back touches a block: at its far edge, so that its name can be read. */
export const beyond = ([x, y]: Spot, deep: number): Spot => [x, y + deep / 2 - 0.14];
/** The way back over the blocks, from one place to another. Returns what draws as much of it. */
export function arc(to: Object3D, [ax, ay]: Spot, [bx, by]: Spot, up: number): (much: number, clock: number) => void {
  const shape = tube([[ax, ay, up + 0.1], [lerp(ax, bx, 0.22), lerp(ay, by, 0.22), up + 1], [lerp(ax, bx, 0.5), lerp(ay, by, 0.5), up + 1.35], [lerp(ax, bx, 0.78), lerp(ay, by, 0.78), up + 1], [bx, by, up + 0.1]], 0.085, 48, 8);
  const bits = shape.index!.count;
  const one: Mesh = solid(to, shape, own(FOUND), [0, 0, 0], { line: 0 });
  return (goes, clock) => {
    const much = ease.inOut(win(0, 1, goes));
    one.visible = much > 0;
    shape.setDrawRange(0, Math.floor((bits * much) / 48) * 48);
    (one.material as MeshToonMaterial).emissive.set('#0c7a4a').multiplyScalar(0.35 + 0.35 * Math.sin(clock * 3));
  };
}
