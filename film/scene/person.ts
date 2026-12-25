/** Somebody who asks why. */
import { Group, type Object3D } from 'three';
import { written } from '../../pictures/kit/hand.ts';
import { GOLD, INK, RED, ball, box, drawn, paint, pill, pop, put, rod, size, solid, tube, weld, type V } from '../ink.ts';
import type { Line } from '../strokes.ts';

export interface Stay { readonly at: V; readonly turn: number; readonly color?: string; /** When they come, when they ask, and when they are gone. */ readonly comes: number; readonly asks: number; readonly until: number }
export function person(to: Object3D, { at, turn, color = GOLD, comes, asks: when, until }: Stay): (t: number, clock: number) => void {
  const one = put(to, new Group(), at);
  one.rotation.y = turn;
  const body = put(one, new Group());
  for (const x of [-0.17, 0.17]) solid(body, tube([[x, 0.75, 0], [x * 1.15, 0.36, 0.03], [x * 1.2, 0.07, 0], [x * 1.2, 0.05, 0.24]], 0.075, 14), paint(INK), [0, 0, 0], { line: 0 });
  solid(body, rod(0.52, 1.15, { top: 0.24, fine: 20 }), color, [0, 1.22, 0]);
  weld(body);
  const [left, right] = [-1, 1].map((side) => { const arm = put(one, new Group(), [side * 0.28, 1.62, 0]); solid(arm, pill(0.095, 0.62), color, [0, -0.34, 0]); solid(arm, ball(0.12, 12), '#e7b48e', [0, -0.72, 0]); return weld(arm); });
  const head = put(one, new Group(), [0, 2.24, 0]);
  const skull = put(head, new Group());
  solid(skull, ball(0.46, 26), '#e7b48e');
  solid(skull, ball(0.49, 26).clone().scale(1, 0.72, 1), INK, [0, 0.19, -0.09], { line: 0 });
  for (const x of [-0.16, 0.16]) solid(skull, ball(0.052, 10), paint(INK), [x, 0, 0.44], { line: 0 });
  solid(skull, tube([[-0.1, -0.2, 0.41], [0, -0.23, 0.42], [0.1, -0.2, 0.41]], 0.022, 8), paint(INK), [0, 0, 0], { line: 0 });
  weld(skull);
  const bubble = put(one, new Group(), [-0.1, 3.72, 0.1]);
  solid(bubble, box(2.5, 1.35, 0.12, 0.45), '#ffffff');
  drawn(bubble, written('Why?', [0, 0]).map(({ d }): Line => ({ d, color: RED, wide: 1.6 })), [0, -0.38, 0.08], { size: 0.078 });
  drawn(bubble, [{ d: 'M.35 .67L.15 1.05L.75 .66', color: INK, wide: 0.06 }], [0, 0, 0]);
  return (t, clock) => {
    size(one, pop(t, comes, until) * 1.08);
    if (!one.visible) return;
    const asks = pop(t, when, Infinity, 0.08);
    right!.rotation.z = 0.2 + 2.35 * asks + Math.sin(clock * 3) * 0.08 * asks;
    left!.rotation.z = -0.24 - Math.sin(clock * 1.5) * 0.04;
    head.rotation.set(0.05, Math.sin(clock * 0.9) * 0.1, Math.sin(clock * 1.2) * 0.04);
    size(bubble, asks);
  };
}
