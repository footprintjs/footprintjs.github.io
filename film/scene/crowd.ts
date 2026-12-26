/**
 * Work that has no plan. Two people and an agent use the same screen, and each of them picks what comes next: first what they want is over their head, then their feet go there.
 * It is a drawn example. Nobody recorded it, and the page says so.
 */
import { Group, type Object3D } from 'three';
import { BLUE, RED, pop, put, type Act, type V } from '../ink.ts';
import { ease, lerp, win } from '../math.ts';
import { T, type Told } from '../script.ts';
import { bubble, person, type Says } from './person.ts';
import { stroll, type Leg } from './screen.ts';

export const VIOLET = '#7a4fc4';
type Who = 'you' | 'friend' | 'agent';
export const COLOURS: Readonly<Record<Who, string>> = { you: BLUE, friend: VIOLET, agent: RED };
/** The same buttons, and three ways through them. The voucher comes after the order, as in the code. */
export const WAYS: Readonly<Record<Who, readonly Leg[]>> = {
  you: [{ by: [[-4.9, -3.1], [-4.8, -1.3]], button: 'open-order' }, { by: [[-1.3, 1.5]], button: 'see-photos' }, { by: [[2.9, 1.1], [3.9, 0.1]], button: 'send-voucher' }],
  friend: [{ by: [[1.5, 3.2], [1.3, 2.5]], button: 'see-photos' }, { by: [[0.1, -0.4], [-0.6, -1.7]], button: 'write-note' }, { by: [[-4.4, -1.9], [-4.7, -0.3]], button: 'open-order' }],
  agent: [{ by: [[4.9, -3.2], [2.4, -3.1], [0.3, -2.8]], button: 'write-note' }, { by: [[-0.9, -0.6], [-1.3, 0.4]], button: 'open-order' }, { by: [[-2.9, 2.2], [-1, 2.3]], button: 'see-photos' }],
};
const STEPS = 3;
const LONG = (T.roamed - T.roams) / STEPS;
/** When somebody goes to their next button, and when they are there. */
const goes = (step: number) => T.roams + (step + 0.12) * LONG;
const there = (step: number) => T.roams + (step + 0.88) * LONG;

/** What somebody wants next, each time in one word. The last one stays until this part is over. */
export const wishes = (who: Who, buttons: Readonly<Record<string, string>>): readonly Says[] => WAYS[who].map(({ button }, i) => {
  const word = buttons[button]!.split(' ').at(-1)!;
  return { text: word[0]!.toUpperCase() + word.slice(1), color: COLOURS[who], from: goes(i) - 0.1, until: i === STEPS - 1 ? T.clears : there(i) + 0.03 };
});
/** What the agent wants stands over its head too, but it is no person. */
export function overhead(to: Object3D, at: V, says: readonly Says[], aside: number): (t: number) => void {
  const all = says.map((each) => ({ one: bubble(to, each, at, aside), from: each.from, until: each.until }));
  return (t) => { for (const { one, from, until } of all) one.play(pop(t, from, until, 0.06)); };
}

export interface Crowd {
  readonly play: Act;
  /** How far a button is pressed down by one of them. */
  readonly presses: (button: string, t: number) => number;
}
export function crowd(to: Object3D, face: Object3D, { trail: { buttons } }: Told, friendAt: V): Crowd {
  const walks = (Object.keys(WAYS) as Who[]).map((who) => ({ who, ...stroll(face, WAYS[who], COLOURS[who]) }));
  const friend = person(put(to, new Group()), { at: friendAt, turn: -0.12, color: VIOLET, skin: '#a9704b', hair: '#3a2417', comes: T.shown + 0.02, until: T.clears + 0.04, says: wishes('friend', buttons) });
  const pressed = (Object.keys(buttons)).map((id): readonly [string, readonly number[]] => [id, Object.values(WAYS).flatMap((legs) => legs.flatMap(({ button }, i) => (button === id ? [there(i)] : [])))]);
  const when = new Map(pressed);
  return {
    presses: (button, t) => Math.max(0, ...when.get(button)!.map((at) => Math.sin(Math.PI * win(at - 0.015, at + 0.035, t)))),
    play(t, clock) {
      const left = 1 - ease.inOut(win(T.clears, T.clears + 0.07, t));
      for (const { reached, play } of walks) {
        let far = 0;
        reached.forEach((until, i) => { far = lerp(far, until, ease.inOut(win(goes(i), there(i), t))); });
        play(far, t > goes(0) ? left : 0, pop(t, goes(0) - 0.04, T.clears + 0.05, 0.06));
      }
      friend(t, clock);
    },
  };
}
