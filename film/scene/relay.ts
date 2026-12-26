/**
 * Work that has no plan. There is one screen and one way over it: first you pick a step and go there, then the agent, then you again.
 * Each of them goes on from where the other one stopped, and a baton goes from hand to hand. What they want is over their head first, and then their feet go there.
 * It is a drawn example. Nobody recorded it, and the page says so.
 */
import { Group, type Object3D } from 'three';
import { BLUE, GOLD, INK, RED, box, paint, pop, put, rod, size, solid, weld, type Act, type V } from '../ink.ts';
import { ease, lerp, win } from '../math.ts';
import { T, type Told } from '../script.ts';
import { bubble, type Says } from './person.ts';
import { PLACES, stroll, type Leg } from './screen.ts';

export type Who = 'you' | 'agent';
export const COLOURS: Readonly<Record<Who, string>> = { you: BLUE, agent: RED };
/** Who picks each step, and how they go there. The voucher comes after the order, as in the code. */
export const LEGS: readonly (Leg & { readonly who: Who })[] = [
  { who: 'you', by: [[-4.9, -3.1], [-4.85, -0.9]], button: 'open-order' },
  { who: 'agent', by: [PLACES['open-order']!, [-1.1, 0.1], [-0.5, -1.5]], button: 'write-note' },
  { who: 'you', by: [PLACES['write-note']!, [0.3, -2.7], [1.15, -1.1]], button: 'see-photos' },
  { who: 'agent', by: [PLACES['see-photos']!, [3.3, 1.9], [4.6, 0.5]], button: 'send-voucher' },
];
const LONG = (T.roamed - T.roams) / LEGS.length;
/** When somebody goes to the button they picked, and when they are there. After that the baton goes on. */
const goes = (step: number) => T.roams + step * LONG;
const there = (step: number) => goes(step) + LONG * 0.62;

/** What somebody wants next, each time in one word. The last one stays until this part is over. */
export const wishes = (who: Who, buttons: Readonly<Record<string, string>>): readonly Says[] => LEGS.flatMap(({ who: each, button }, i) => {
  if (each !== who) return [];
  const word = buttons[button]!.split(' ').at(-1)!;
  return [{ text: word[0]!.toUpperCase() + word.slice(1), color: COLOURS[who], from: goes(i) - 0.07, until: i === LEGS.length - 1 ? T.clears : there(i) + 0.03 }];
});
/** When it is the turn of somebody: one lowers the hand, and then the other one raises it. */
export const turns = (who: Who, t: number): number => Math.max(...LEGS.map(({ who: each }, i) => (each === who ? win(goes(i) - 0.07, goes(i) - 0.01, t) * (1 - win(...(i === LEGS.length - 1 ? [T.clears - 0.04, T.clears + 0.02] as const : [there(i), there(i) + 0.06] as const), t)) : 0)));
/** What the agent wants stands over its head too, but it is no person. */
export function overhead(to: Object3D, at: V, says: readonly Says[], aside: number): (t: number) => void {
  const all = says.map((each) => ({ one: bubble(to, each, at, aside), from: each.from, until: each.until }));
  return (t) => { for (const { one, from, until } of all) one.play(pop(t, from, until, 0.06)); };
}

/** The baton: whoever has it picks the next step. `hands`: where it is held up. */
function baton(to: Object3D, hands: Readonly<Record<Who, V>>): Act {
  const one = put(to, new Group());
  solid(one, rod(0.15, 1.25), GOLD);
  for (const side of [-1, 1]) solid(one, rod(0.155, 0.16), paint(INK), [0, side * 0.42, 0], { line: 0 });
  weld(one);
  return (t, clock) => {
    size(one, pop(t, T.shown + 0.04, T.clears + 0.02));
    if (!one.visible) return;
    // the last step that has begun, and how far the baton is on its way to the one who picks it
    const now = Math.max(0, LEGS.findLastIndex((_, i) => t >= (i ? there(i - 1) + 0.01 : 0)));
    const flies = now ? ease.inOut(win(there(now - 1) + 0.01, goes(now) - 0.01, t)) : 1;
    const [[ax, ay, az], [bx, by, bz]] = [hands[LEGS[Math.max(0, now - 1)]!.who], hands[LEGS[now]!.who]];
    const high = Math.sin(Math.PI * flies);
    one.position.set(lerp(ax, bx, flies), lerp(ay, by, flies) + high * 1.5 + Math.sin(clock * 3) * 0.04, lerp(az, bz, flies));
    const mine = LEGS[now]!.who === 'you';
    one.rotation.z = (mine ? 1 : -1) * Math.PI * 2 * flies + (mine ? -0.35 : 0.3);
  };
}

export interface Relay {
  readonly play: Act;
  /** How far a button is pressed down by one of them. */
  readonly presses: (button: string, t: number) => number;
}
export function relay(to: Object3D, face: Object3D, hands: Readonly<Record<Who, V>>): Relay {
  const walks = LEGS.map((leg, i) => ({ i, ...stroll(face, [leg], COLOURS[leg.who]) }));
  const goesOn = baton(to, hands);
  return {
    presses: (button, t) => Math.max(0, ...LEGS.map((leg, i) => (leg.button === button ? Math.sin(Math.PI * win(there(i) - 0.015, there(i) + 0.03, t)) : 0))),
    play(t, clock) {
      const left = 1 - ease.inOut(win(T.clears - 0.02, T.clears + 0.05, t));
      for (const { i, long, reached, play } of walks) play(ease.inOut(win(goes(i), there(i), t)) * Math.min(long, reached[0]!), t > goes(i) ? left : 0, pop(t, goes(i) - 0.04, i === LEGS.length - 1 ? T.clears + 0.02 : there(i) + 0.08, 0.05));
      goesOn(t, clock);
    },
  };
}
