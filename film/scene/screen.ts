/** The screen of a small app, as it lies on the floor: its bar, the places of its buttons, and how somebody walks from one button to another. */
import { CatmullRomCurve3, Group, Vector3, type Object3D } from 'three';
import { GOLD, box, flat, put, rod, solid, weld } from '../ink.ts';
import type { Spot } from '../strokes.ts';
import { walker } from './feet.ts';

export const [WIDE, HIGH] = [10.4, 7] as const;
/** How large a button is: across, deep, and up. */
export const [W, D, UP] = [2.45, 1.5, 0.62] as const;
const [BAR, TEAL] = [0.8, '#17898a'] as const;
/** Where the buttons are, seen from above: to the right, and away from the reader. */
export const PLACES: Readonly<Record<string, Spot>> = { 'open-order': [-3.1, 0.85], 'see-photos': [0.75, 1.1], 'write-note': [-2.35, -2.05], 'send-voucher': [2.95, -1.55] };
const onButton = ([x, y]: Spot) => Object.values(PLACES).some(([bx, by]) => Math.abs(x - bx) < W / 2 && Math.abs(y - by) < D / 2);

/** Its third direction is up, so what is on the screen goes on this. */
export function screen(to: Object3D): Group {
  const face = put(to, new Group(), [0, 0.3, 0]);
  face.rotation.x = -Math.PI / 2;
  const panel = put(face, new Group());
  const top = HIGH / 2 - BAR / 2 - 0.05;
  solid(panel, box(WIDE + 0.4, HIGH + 0.4, 0.26, 0.5), TEAL, [0, 0, -0.17]);
  solid(panel, box(WIDE, HIGH, 0.08, 0.3), '#ffffff', [0, 0, -0.04], { line: 0.02 });
  solid(panel, box(WIDE - 0.1, BAR, 0.02, 0.26), '#cdeceb', [0, top, 0.006], { line: 0, shadow: false });
  ['#ff8f7a', GOLD, '#7ccf9f'].forEach((color, i) => solid(panel, rod(0.15, 0.05).rotateX(Math.PI / 2), color, [-WIDE / 2 + 0.55 + i * 0.48, top, 0.03], { line: 0, shadow: false }));
  solid(panel, box(4.4, 0.4, 0.02, 0.2), '#ffffff', [0.4, top, 0.022], { line: 0, shadow: false });
  weld(panel);
  return face;
}

/** Where somebody goes on the way to a button, and the button. */
export interface Leg { readonly by: readonly Spot[]; readonly button: string }
export interface Stroll {
  readonly long: number;
  /** How far it is to each button. */
  readonly reached: readonly number[];
  readonly play: ReturnType<typeof walker>['play'];
}
/** Somebody goes over the screen, from one button to the next. The feet and the prints have their colour. */
export function stroll(face: Object3D, legs: readonly Leg[], color: string): Stroll {
  const places = legs.flatMap(({ by, button }) => [...by, PLACES[button]!]);
  const curve = new CatmullRomCurve3(places.map(([a, b]) => new Vector3(a, b, 0)), false, 'catmullrom', 0.5);
  const spots = curve.getPoints(places.length * 14).map((p): Spot => [p.x, p.y]);
  const { long, reached, play } = walker(face, spots, { stride: 0.46, on: onButton, up: UP, color, shoe: color });
  // the button is where the way comes nearest to its middle. The same button can come twice, so each one is looked for after the one before
  let after = 0;
  const at = legs.map(({ by, button }) => {
    const [x, y] = PLACES[button]!;
    const until = Math.min(spots.length, after + (by.length + 1) * 14 + 1);
    let best = after;
    for (let k = after; k < until; k += 1) if (Math.hypot(spots[k]![0] - x, spots[k]![1] - y) < Math.hypot(spots[best]![0] - x, spots[best]![1] - y)) best = k;
    after = best;
    return reached[best]!;
  });
  return { long, reached: at, play };
}
