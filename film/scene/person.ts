/** Somebody who stands beside the work: they want something, or they ask why. */
import { Group, type Object3D } from 'three';
import { wide as widthOf, written } from '../../pictures/kit/hand.ts';
import { GOLD, INK, RED, ball, box, drawn, paint, pill, pop, put, rod, size, solid, tube, weld, type V } from '../ink.ts';
import type { Line } from '../strokes.ts';

const LETTER = 0.063;
/** A word by hand over somebody's head. `aside`: how far to the right of the head it stands. */
export function bubble(to: Object3D, { text, color = RED }: Pick<Says, 'text' | 'color'>, [x, y, z]: V, aside = 0): { readonly play: (much: number) => void } {
  const one = put(to, new Group(), [x + aside, y, z]);
  solid(one, box(Math.max(2, widthOf(text) * LETTER + 0.7), 1.15, 0.12, 0.4), '#ffffff');
  drawn(one, written(text, [0, 0]).map(({ d }): Line => ({ d, color, wide: 1.7 })), [0, -0.3, 0.08], { size: LETTER });
  const to_ = -aside * 0.8;
  drawn(one, [{ d: `M${to_ + 0.2} .57L${to_} .95L${to_ + 0.6} .56`, color: INK, wide: 0.06 }], [0, 0, 0]);
  return { play: (much) => size(one, much) };
}

/** What they say, and when. */
export interface Says { readonly text: string; readonly color?: string; readonly from: number; readonly until: number }
/** Where somebody stands and how they turn, from when until when. */
export interface Stay { readonly at: V; readonly turn: number; readonly comes: number; readonly until: number }
/** Somebody can stand at one place after the other. Puts them where they are at this moment, or nowhere. */
export function stands(one: Object3D, stays: readonly Stay[], t: number, large = 1): void {
  const { at: [x, y, z], turn, comes, until } = stays.findLast((stay) => t >= stay.comes) ?? stays[0]!;
  one.position.set(x, y, z);
  one.rotation.y = turn;
  size(one, pop(t, comes, until) * large);
}
interface Somebody {
  readonly stays: readonly Stay[]; readonly says: readonly Says[];
  /** How far to the right of the head the words stand. */ readonly aside?: number;
  readonly color?: string; readonly skin?: string; readonly hair?: string;
}
export function person(to: Object3D, { stays, says, aside = -0.1, color = GOLD, skin = '#e7b48e', hair = INK }: Somebody): (t: number, clock: number) => void {
  const one = put(to, new Group());
  const body = put(one, new Group());
  for (const x of [-0.17, 0.17]) solid(body, tube([[x, 0.75, 0], [x * 1.15, 0.36, 0.03], [x * 1.2, 0.07, 0], [x * 1.2, 0.05, 0.24]], 0.075, 14), paint(INK), [0, 0, 0], { line: 0 });
  solid(body, rod(0.52, 1.15, { top: 0.24, fine: 20 }), color, [0, 1.22, 0]);
  weld(body);
  const [left, right] = [-1, 1].map((side) => { const arm = put(one, new Group(), [side * 0.28, 1.62, 0]); solid(arm, pill(0.095, 0.62), color, [0, -0.34, 0]); solid(arm, ball(0.12, 12), skin, [0, -0.72, 0]); return weld(arm); });
  const head = put(one, new Group(), [0, 2.24, 0]);
  const skull = put(head, new Group());
  solid(skull, ball(0.46, 26), skin);
  solid(skull, ball(0.49, 26).clone().scale(1, 0.72, 1), hair, [0, 0.19, -0.09], { line: 0 });
  for (const x of [-0.16, 0.16]) solid(skull, ball(0.052, 10), paint(INK), [x, 0, 0.44], { line: 0 });
  solid(skull, tube([[-0.1, -0.2, 0.41], [0, -0.23, 0.42], [0.1, -0.2, 0.41]], 0.022, 8), paint(INK), [0, 0, 0], { line: 0 });
  weld(skull);
  const bubbles = says.map((each) => ({ from: each.from, ends: each.until, ...bubble(one, each, [0, 3.6, 0.1], aside) }));
  return (t, clock) => {
    stands(one, stays, t, 1.08);
    if (!one.visible) return;
    let lifts = 0;
    for (const { from, ends, play } of bubbles) { const there = pop(t, from, ends, 0.07); play(there); lifts = Math.max(lifts, there); }
    right!.rotation.z = 0.2 + 2.35 * lifts + Math.sin(clock * 3) * 0.08 * lifts;
    left!.rotation.z = -0.24 - Math.sin(clock * 1.5) * 0.04;
    head.rotation.set(0.05, Math.sin(clock * 0.9) * 0.1, Math.sin(clock * 1.2) * 0.04);
  };
}
