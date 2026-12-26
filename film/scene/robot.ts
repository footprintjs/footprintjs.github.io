/** The AI: a friendly robot that has read all the lines, and draws the whiteboard again as well as it can. */
import { Group, type Object3D } from 'three';
import { closed, head, line, wide, written, type Spot } from '../../pictures/kit/hand.ts';
import { INK, RED, ball, box, drawn, draws, flat, paint, pill, pop, put, rod, size, solid, tube, unfold, weld, words, type Act, type Drawing } from '../ink.ts';
import { clamp, during, ease, lerp, win } from '../math.ts';
import { EASEL_AT, ROBOT_AT, T, type Told } from '../script.ts';
import type { Line } from '../strokes.ts';
import { pen } from './board.ts';

/** What it does at a moment: how it turns its head, and how much it doubts. */
export interface Mood { readonly turn: number; readonly nod: number; readonly doubt: number; readonly points: number; /** How far it holds up the hand on the side of the reader's left. */ readonly holds?: number }
export function robotOf(to: Object3D, shell = '#ffffff', band = '#dfe6f5'): (mood: Mood, clock: number) => Group {
  const one = put(to, new Group());
  const body = put(one, new Group(), [0, 1.35, 0]);
  const chest = put(body, new Group());
  solid(chest, box(1.9, 1.5, 1.2, 0.55, 8), shell);
  solid(chest, box(1.1, 0.6, 0.1, 0.16), band, [0, 0, 0.62], { line: 0.03 });
  for (const [i, color] of ['#2d66d8', '#ffc83a', '#14935c'].entries()) solid(chest, rod(0.085, 0.08).rotateX(Math.PI / 2), color, [-0.3 + i * 0.3, 0, 0.7], { line: 0 });
  solid(chest, rod(0.28, 0.4), band, [0, 0.9, 0]);
  weld(chest);
  const arms = [-1, 1].map((side) => {
    const arm = put(body, new Group(), [side * 1.08, 0.45, 0]);
    solid(arm, pill(0.17, 0.75), shell, [0, -0.42, 0]);
    solid(arm, ball(0.25, 16), band, [0, -0.98, 0]);
    return weld(arm);
  });
  const top = put(one, new Group(), [0, 3.4, 0]);
  const skull = put(top, new Group());
  solid(skull, box(2.7, 1.95, 1.8, 0.75, 9), shell);
  for (const side of [-1, 1]) solid(skull, rod(0.36, 0.34).rotateZ(Math.PI / 2), '#7fa4ff', [side * 1.46, 0, 0]);
  solid(skull, rod(0.05, 0.6), shell, [0, 1.22, 0]);
  weld(skull);
  solid(top, box(2.1, 1.24, 0.12, 0.5, 9), flat('#16224f'), [0, 0, 0.92], { line: 0, shadow: false });
  const eyes = [-0.46, 0.46].map((x) => solid(top, box(0.34, 0.52, 0.06, 0.16), flat('#8fd0ff'), [x, 0.02, 1], { line: 0, shadow: false }));
  const tip = solid(top, ball(0.19, 14), '#ffc83a', [0, 1.62, 0]);
  return ({ turn, nod, doubt, points, holds = 0 }, clock) => {
    body.position.y = 1.35 + Math.sin(clock * 1.7) * 0.07;
    top.position.y = 3.4 + Math.sin(clock * 1.7 - 0.5) * 0.1;
    top.rotation.set(nod, turn, doubt * Math.sin(clock * 1.2) * 0.13);
    arms[0]!.rotation.set(0, 0, -0.24 - doubt * 1.9 - holds * 1.75 + Math.sin(clock * 1.7) * 0.05);
    arms[1]!.rotation.set(-points * 1.3, 0, 0.24 + points * 0.55 - Math.sin(clock * 1.7) * 0.05);
    const blink = Math.abs(((clock * 0.27) % 1) - 0.5) < 0.018 ? 0.12 : 1;
    eyes.forEach((eye, i) => { eye.scale.set(1, blink * (doubt > 0.5 && i ? 0.55 : 1), 1); eye.position.x = (i ? 0.46 : -0.46) + clamp(turn, -0.5, 0.5) * 0.16; });
    tip.scale.setScalar(1 + Math.sin(clock * 4) * 0.12);
    return one;
  };
}

/** What it draws: only what the lines have told, and one box that it cannot fill. */
const GUESS: Readonly<Record<string, Spot>> = { asked: [70, 66], find: [200, 66], points: [330, 66], no: [330, 178] };
const UNKNOWN: Spot = [150, 178];
/** Its arrows. It is not sure of the last two. */
const LEADS: readonly (readonly [from: string, to: string, sure: boolean])[] = [['asked', 'find', true], ['find', 'points', false], ['points', 'no', false]];
const [WIDE, HIGH, ONE] = [7.2, 4.7, 1 / 57] as const;
const GREY = '#7a86b8';

export function guess(to: Object3D, { boxes }: Told): Act {
  const [x, z, turn] = ROBOT_AT;
  const stand = put(to, new Group(), [x, 0, z]);
  const move = robotOf(stand);

  const [ex, ez, faces] = EASEL_AT;
  const easel = put(to, new Group(), [ex, 0, ez]);
  easel.rotation.y = faces;
  const folds = put(easel, new Group());
  const still = put(folds, new Group());
  for (const side of [-1, 1]) solid(still, rod(0.1, 6.6), '#c08a55', [side * 2.1, 3.2, -0.32]).rotation.z = side * 0.13;
  solid(still, box(5.6, 0.16, 0.5, 0.06), '#c08a55', [0, 1.08, 0.08]);
  solid(still, box(WIDE, HIGH, 0.08, 0.06), '#ffffff', [0, 1.2 + HIGH / 2, 0]);
  weld(still);
  for (const each of still.children) each.receiveShadow = false; // the drawing has to be read
  const sheet = put(folds, new Group(), [0, 1.2 + HIGH / 2, 0.07]);
  const place = ([a, b]: Spot): Spot => [(a - 200) * ONE, (124 - b) * ONE];
  const boxed = ([a, b]: Spot, seed: number) => line(closed([[a - 46, b - 29], [a + 46, b - 31], [a + 45, b + 30], [a - 47, b + 29]], seed), seed + 5);
  const lines: Line[] = [];
  /** The question marks on the sheet: where, and after how many lines. */
  const doubts: { readonly at: Spot; readonly after: number }[] = [];
  Object.entries(GUESS).forEach(([id, at], i) => {
    for (const [from, end, sure] of LEADS.filter((lead) => lead[1] === id)) {
      const [[ax, ay], [bx, by]] = [GUESS[from]!, GUESS[end]!];
      const [a, b]: [Spot, Spot] = ay === by ? [[ax + 50, ay], [bx - 52, by]] : [[ax, ay + 33], [bx, by - 35]];
      lines.push({ d: line([a, b], i + 40, 1), color: GREY, wide: 3 }, { d: head(a, b), color: GREY, wide: 3 });
      if (!sure) doubts.push({ at: ay === by ? [(a[0] + b[0]) / 2, a[1] - 18] : [a[0] - 24, (a[1] + b[1]) / 2], after: lines.length });
    }
    lines.push({ d: boxed(at, i + 31), color: GREY, wide: 3 });
    const name = boxes[id]!.split(' ');
    name.forEach((word, k) => lines.push(...written(word, [at[0], at[1] + (k - (name.length - 1) / 2) * 19 + 6], Math.min(1.35, 78 / wide(word))).map(({ d }): Line => ({ d, color: GREY, wide: 2.6 }))));
  });
  lines.push({ d: boxed(UNKNOWN, 77), color: '#b3bdd6', wide: 3 });
  doubts.push({ at: UNKNOWN, after: lines.length });
  const picture = drawn(sheet, lines, [0, 0, 0], { place, size: ONE });
  const hand = pen(sheet, GREY);
  const mark = (on: Object3D, high: number) => { const one = put(on, new Group()); drawn(one, [{ d: written('?', [0, 0])[0]!.d, color: RED, wide: 1.9 }], [0, -high / 2, 0], { size: high / 10 }); return one; };
  const asks = doubts.map(({ at, after }) => { const one = mark(sheet, 0.72); one.position.set(...place(at), 0.06); return { one, from: lerp(T.guesses, T.guessed - 0.03, after / lines.length) }; });
  // and some more go around its head
  const flies = [0, 1, 2].map((i) => ({ one: mark(stand, 1.1 + i * 0.15), i }));

  const bubble = put(to, new Group(), [x + 1.9, 6.9, z + 0.6]);
  const inner = put(bubble, new Group(), [1.2, 0, 0]);
  const word = words(inner, 'Because of the points?', 0.52, [0, 0, 0.1]);
  solid(inner, box(word.wide + 0.9, 1.15, 0.12, 0.42), '#ffffff');
  solid(inner, tube([[-word.wide / 2 + 0.6, -0.55, 0], [-word.wide / 2 + 0.25, -0.95, 0], [-word.wide / 2 - 0.15, -1.15, 0]], 0.09, 10), paint(INK), [0, 0, 0], { line: 0 });
  weld(inner);

  const sees = (what: Drawing, t: number) => win(T.guesses, T.guessed, t) * (what ? 1 : 0);
  return (t, clock) => {
    const there = t > T.logs + 0.7 && t < T.lies + 0.05;
    stand.visible = easel.visible = there;
    bubble.visible = false;
    if (!there) return;
    const comes = ease.back(win(T.reads - 0.16, T.reads + 0.02, t));
    size(stand, comes * 1.12);
    const [eats, draw] = [during(t, T.reads + 0.02, T.guesses + 0.06, 0.08), win(T.guesses, T.guesses + 0.1, t)];
    const doubt = win(T.guessed - 0.1, T.guessed + 0.06, t);
    stand.rotation.y = lerp(0, turn, draw);
    move({ turn: lerp(eats * Math.sin(clock * 5) * 0.12, 0.42, draw), nod: -eats * 0.3 + draw * 0.02, doubt, points: draw * (1 - doubt) }, clock);
    unfold(folds, ease.back(win(T.reads + 0.06, T.reads + 0.26, t)));
    const much = sees(picture, t);
    draws(picture, much);
    hand.visible = much > 0 && much < 1;
    if (hand.visible) { const { x: px, y: py, up } = picture.lines.pen(much); hand.position.set(px, py, up ? 0.4 : 0.03); hand.rotation.set(1.05, 0, -0.55); }
    for (const { one, from } of asks) { size(one, pop(t, from, Infinity, 0.06)); one.rotation.z = Math.sin(clock * 1.6 + from * 40) * 0.12; }
    for (const { one, i } of flies) {
      size(one, pop(t, T.guessed - 0.05 + i * 0.03, Infinity, 0.08));
      const angle = clock * 0.55 + i * 2.1;
      one.position.set(Math.sin(angle) * 1.9 - 0.7, 4.7 + Math.sin(clock * 1.3 + i) * 0.25 + i * 0.25, Math.cos(angle) * 0.9 + 0.5);
      one.rotation.y = Math.sin(angle) * 0.4;
    }
    size(bubble, pop(t, T.guessed, Infinity, 0.08));
    bubble.position.y = 6.9 + Math.sin(clock * 1.7) * 0.06;
  };
}
