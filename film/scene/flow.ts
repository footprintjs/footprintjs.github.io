/** Our way: every box that was drawn becomes a block, which is a step of the code. The flow runs and keeps its record, and the record is walked back from the answer. */
import { Group, Shape, type MeshBasicMaterial, type MeshToonMaterial, type Object3D } from 'three';
import { wide, written } from '../../pictures/kit/hand.ts';
import { BLUE, GOLD, GREEN, INK, RED, ball, box, cut, drawn, fade, flat, mixed, oneInk, own, paint, pill, pop, put, rod, sign, size, solid, tube, unfold, weld, words, type Act, type V } from '../ink.ts';
import { during, ease, lerp, win } from '../math.ts';
import { T, type Told } from '../script.ts';
import type { Line, Spot } from '../strokes.ts';
import { HIGH, UNIT, onBoard } from './board.ts';
import { prints, shoes, stepsAlong } from './feet.ts';

/** How large a block is, and half of the decision. */
const [W, D, UP] = [106 * UNIT, 66 * UNIT, 0.8] as const;
const ASKS = [62 * UNIT, 41 * UNIT] as const;
const STEP = 0.48;
const PALE = '#c6d1ea';
/** Where the sign of a step is, seen from the middle of its block: across, up, and nearer to the eye. */
const BESIDE: Readonly<Record<string, V>> = { find: [0, UP + 1.15, -0.9], points: [-2.35, UP + 0.1, 0.3], rule: [0.8, UP + 1.45, -1], no: [-2.45, UP + 0.1, 0.3] };
/** Where a place of the board is in the world, once the board lies on the floor. */
const lying = ([x, y]: Spot, up = 0): V => [x, 0.3 + up, -y];

/** Somebody who asks. */
function person(to: Object3D): (t: number, clock: number) => void {
  const one = put(to, new Group(), [6.35, 0, 3.5]);
  one.rotation.y = -0.42;
  const body = put(one, new Group());
  for (const x of [-0.17, 0.17]) solid(body, tube([[x, 0.75, 0], [x * 1.15, 0.36, 0.03], [x * 1.2, 0.07, 0], [x * 1.2, 0.05, 0.24]], 0.075, 14), paint(INK), [0, 0, 0], { line: 0 });
  solid(body, rod(0.52, 1.15, { top: 0.24, fine: 20 }), GOLD, [0, 1.22, 0]);
  weld(body);
  const [left, right] = [-1, 1].map((side) => { const arm = put(one, new Group(), [side * 0.28, 1.62, 0]); solid(arm, pill(0.095, 0.62), GOLD, [0, -0.34, 0]); solid(arm, ball(0.12, 12), '#e7b48e', [0, -0.72, 0]); return weld(arm); });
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
    size(one, pop(t, T.asks - 0.14, T.walked - 0.04) * 1.08);
    if (!one.visible) return;
    const asks = pop(t, T.asks, Infinity, 0.08);
    right!.rotation.z = 0.2 + 2.35 * asks + Math.sin(clock * 3) * 0.08 * asks;
    left!.rotation.z = -0.24 - Math.sin(clock * 1.5) * 0.04;
    head.rotation.set(0.05, Math.sin(clock * 0.9) * 0.1, Math.sin(clock * 1.2) * 0.04);
    size(bubble, asks);
  };
}

/** What stands behind the flow: the code on one side, and on the other side the record that the run leaves. */
function sheet(to: Object3D, { boxes, calls, ran, behind, state }: Told, came: readonly number[], found: Readonly<Record<string, number>>): Act {
  const [wide_, high, band, row] = [8.7, 4.1, 0.78, 0.53] as const;
  const stand = put(to, new Group(), [0, 0.05, -HIGH / 2 - 1.5]);
  const folds = put(stand, new Group());
  const turns = put(folds, new Group(), [0, high / 2 + 0.95, 0]);
  for (const side of [-1, 1]) solid(folds, rod(0.1, 1.6), '#c3cce0', [side * 3.1, 0.8, 0]);
  const plate = put(turns, new Group());
  solid(plate, box(wide_, high, 0.14, 0.18), '#ffffff', [0, 0, 0], { line: 0.05 });
  weld(plate);
  const sides = [0, Math.PI].map((turn) => { const one = put(turns, new Group()); one.rotation.y = turn; return one; });
  const title = (on: Object3D, text: string, color: string) => {
    solid(on, box(wide_ - 0.08, band, 0.03, 0.15), color, [0, high / 2 - band / 2 - 0.04, 0.075], { line: 0, shadow: false });
    drawn(on, written(text, [0, 0]).map(({ d }): Line => ({ d, color: INK, wide: 1.5 })), [-wide_ / 2 + 0.4 + (wide(text) * 0.045) / 2, high / 2 - band + 0.21, 0.1], { size: 0.045 });
  };
  const rowAt = (i: number) => high / 2 - band - 0.38 - i * row;
  title(sides[0]!, 'The code', '#cfe0ff');
  const code = calls.map(({ before, name }, i) => {
    const from = -wide_ / 2 + 0.4 + (before.startsWith('.') ? 0.45 : 0);
    const first = words(sides[0]!, before, 0.3, [from, rowAt(i), 0.09], { mono: true, from: 'left', color: '#6a76a4', weight: 500 });
    const own_ = words(sides[0]!, name, 0.3, [from + first.wide - 0.03, rowAt(i), 0.09], { mono: true, from: 'left', color: BLUE });
    return [first, own_, words(sides[0]!, '\', …)', 0.3, [from + first.wide + own_.wide - 0.06, rowAt(i), 0.09], { mono: true, from: 'left', color: '#6a76a4', weight: 500 })];
  });
  title(sides[1]!, 'The record', '#ffe29a');
  const left: Readonly<Record<string, string>> = { asked: `order: ${state.order}`, find: `daysAgo: ${state.daysAgo}`, points: `points: ${state.points}`, rule: 'decided: no', no: `answer: ${state.answer}` };
  const record = ran.map((id, i) => {
    const y = rowAt(i) - i * 0.06;
    const lit = solid(sides[1]!, box(wide_ - 0.5, row * 0.94, 0.02, 0.1), flat('#bdf0d3', { transparent: true }), [0, y, 0.082], { line: 0, shadow: false });
    return { id, lit, all: [words(sides[1]!, `${i + 1}`, 0.34, [-wide_ / 2 + 0.6, y, 0.1], { color: '#a86b00' }), words(sides[1]!, boxes[id]!, 0.38, [-wide_ / 2 + 1.05, y, 0.1], { from: 'left' }), words(sides[1]!, left[id]!, 0.34, [0.5, y, 0.1], { from: 'left', mono: true, color: '#3c4a80', weight: 600 })] };
  });
  return (t) => {
    stand.visible = t > T.lies && t < T.away + 0.2;
    if (!stand.visible) return;
    unfold(folds, ease.back(win(T.lies + 0.06, T.down + 0.04, t)) * (1 - ease.inOut(win(T.away, T.away + 0.18, t))));
    turns.rotation.y = -Math.PI * ease.inOut(win(T.built + 0.03, T.runs + 0.04, t));
    code.forEach((parts, i) => { const there = win(0, 0.05, t - lerp(T.builds, T.built - 0.06, i / (code.length - 1))); for (const part of parts) fade(part, there); });
    record.forEach(({ id, lit, all }, i) => {
      const there = win(0, 0.04, t - came[i]!);
      const green = behind.includes(id) ? win(0, 0.05, t - found[id]!) : 0;
      const pales = behind.includes(id) ? 0 : win(T.walks, T.walks + 0.1, t);
      for (const word of all) fade(word, there * (1 - 0.72 * pales));
      fade(lit as unknown as { visible: boolean; material: MeshBasicMaterial }, green);
    });
  };
}

export function flow(to: Object3D, face: Object3D, told: Told): Act {
  const { boxes, places, ran, behind, state } = told;
  const spot = (id: string) => onBoard(places[id]!);
  const blocks = Object.entries(boxes).map(([id, name], i) => {
    const one = put(face, new Group(), [...spot(id), 0.03]);
    const asks = id === 'rule';
    const [w, d] = ASKS;
    const color = own(BLUE);
    solid(one, asks ? cut(new Shape().moveTo(0, d).lineTo(-w, 0).lineTo(0, -d).lineTo(w, 0), UP) : box(W, D, UP, 0.14), color, [0, 0, UP / 2], { line: 0.05 });
    const ink = oneInk('#ffffff');
    const parts = name.split(' ');
    const letter = Math.min(1.55, ...parts.map((part) => (asks ? 68 : 92) / wide(part)));
    drawn(one, parts.flatMap((part, k) => written(part, [0, (k - (parts.length - 1) / 2) * 21 + 5 * letter], letter).map(({ d }): Line => ({ d, color: '#ffffff', wide: 3.1 }))), [0, 0, UP + 0.025], { size: UNIT, ink });
    return { id, one, color, ink, from: lerp(T.builds, T.built - 0.06, i / (Object.keys(boxes).length - 1)) };
  });
  const by = Object.fromEntries(blocks.map((each) => [each.id, each]));

  // the way of the run, over the blocks
  const first = spot(ran[0]!);
  const { steps, long, reached } = stepsAlong([[first[0] - 1.9, first[1]], ...ran.map(spot)], STEP);
  const [begins, ends] = [T.runs + 0.02, T.answered - 0.04];
  const walked = (t: number) => win(begins, ends, t) * long;
  /** When the run is at each step. */
  const came = ran.map((_, i) => lerp(begins, ends, reached[i + 1]! / long) - 0.02);
  const onBlock = ([x, y]: Spot) => ran.some((id) => { const [bx, by_] = spot(id); return id === 'rule' ? Math.abs(x - bx) / ASKS[0] + Math.abs(y - by_) / ASKS[1] < 1 : Math.abs(x - bx) < W / 2 && Math.abs(y - by_) < D / 2; });
  const ground = steps.map(({ at }) => (onBlock(at) ? UP + 0.03 : 0));
  const leaves = prints(face, steps.filter(({ at }) => !onBlock(at)), 0.56, '#f0a400');
  const feet = shoes(face, 0.6, GOLD);

  // the way back
  const each = (T.walked - T.walks - 0.04) / (behind.length - 1);
  const found = Object.fromEntries(behind.map((id, i) => [id, T.walks + i * each]));
  const arcs = behind.slice(1).map((id, i) => {
    const [[ax, ay], [bx, by_]] = [spot(behind[i]!), spot(id)];
    const shape = tube([[ax, ay, UP + 0.1], [lerp(ax, bx, 0.22), lerp(ay, by_, 0.22), UP + 1], [lerp(ax, bx, 0.5), lerp(ay, by_, 0.5), UP + 1.35], [lerp(ax, bx, 0.78), lerp(ay, by_, 0.78), UP + 1], [bx, by_, UP + 0.1]], 0.085, 48, 8);
    return { one: solid(face, shape, own('#1fb573'), [0, 0, 0], { line: 0 }), shape, bits: shape.index!.count, from: found[behind[i]!]! + 0.02, until: found[id]! };
  });

  const [asks, plays] = [person(to), sheet(to, told, came, found)];
  const above = (id: string, text: string, from: number, until: number, color?: string) => {
    // beside its block, so that the names and the way back stay free
    const [aside, up, nearer] = BESIDE[id]!;
    const [x, y, z] = lying(spot(id), up);
    return { one: sign(to, text, [x + aside, y, z + nearer], color ? { color } : {}), from, until, y };
  };
  const [is, was] = [came, T.asks - 0.1];
  const signs = [
    above('find', `${state.daysAgo} days ago`, is[1]!, is[2]! + 0.1), above('points', `${state.points} points`, is[2]!, is[3]! + 0.1), above('rule', 'no', is[3]!, is[4]! + 0.1, RED), above('no', state.answer, is[4]!, T.away),
    above('rule', `${state.daysAgo} days > 30`, found['rule']!, T.away), above('find', `${state.daysAgo} days ago`, found['find']!, T.away),
  ];

  return (t, clock) => {
    for (const { id, one, color, ink, from } of blocks) {
      const up = ease.back(win(from, from + 0.12, t));
      one.visible = up > 0.01;
      if (!one.visible) continue;
      const at = ran.indexOf(id);
      const visited = at < 0 ? 0 : win(came[at]! - 0.01, came[at]! + 0.03, t);
      const green = id in found ? win(found[id]! - 0.01, found[id]! + 0.05, t) : 0;
      const pales = id in found ? 0 : win(T.walks - 0.06, T.walks + 0.08, t);
      const hops = visited > 0 && visited < 1 ? Math.sin(Math.PI * visited) * 0.14 : 0;
      one.scale.z = up * (1 - 0.55 * pales);
      one.position.z = 0.03 - hops + Math.sin(Math.PI * green) * 0.25;
      mixed(color.color, BLUE, GOLD, visited);
      if (green) mixed(color.color, GOLD, '#1fb573', green);
      if (pales) mixed(color.color, visited ? GOLD : BLUE, PALE, pales);
      mixed((ink as MeshBasicMaterial).color, '#ffffff', INK, visited * (1 - green));
      if (pales) mixed(ink.color, visited ? INK : '#ffffff', '#7584b4', pales);
    }
    void by;

    const far = walked(t);
    const at = far / STEP;
    const k = Math.min(steps.length - 1, Math.floor(at));
    const u = Math.min(1, at - k);
    const runs = t > begins - 0.05 && t < T.asks;
    leaves(({ far: mine }) => (t > begins && mine <= far && t < T.away + 0.3 ? 1 : 0));
    feet.forEach((foot, side) => {
      foot.visible = runs;
      if (!runs) return;
      const stays = k % 2 === side;
      const [a, b] = stays ? [k, k] : [Math.max(0, k - 1), Math.min(steps.length - 1, k + 1)];
      const [from, end] = [steps[a]!, steps[b]!];
      const goes = stays ? 0 : ease.inOut(u);
      let turn = end.turn - from.turn;
      if (turn > Math.PI) turn -= Math.PI * 2; else if (turn < -Math.PI) turn += Math.PI * 2;
      foot.position.set(lerp(from.at[0], end.at[0], goes), lerp(from.at[1], end.at[1], goes), lerp(ground[a]!, ground[b]!, ease.inOut(Math.min(1, goes * 1.5))) + 0.03 + (stays ? 0 : Math.sin(Math.PI * goes) * 0.5));
      foot.rotation.set(0, stays ? 0 : -Math.sin(Math.PI * goes) * 0.35, from.turn + turn * goes);
      foot.scale.setScalar(0.6 * Math.max(0.01, pop(t, begins - 0.06, T.asks, 0.06)));
    });

    for (const { one, shape, bits, from, until } of arcs) {
      const much = ease.inOut(win(from, until, t));
      one.visible = much > 0;
      shape.setDrawRange(0, Math.floor((bits * much) / 48) * 48);
      (one.material as MeshToonMaterial).emissive.set('#0c7a4a').multiplyScalar(0.35 + 0.35 * Math.sin(clock * 3));
    }
    signs.forEach(({ one, from, until, y }, i) => {
      size(one, pop(t, from, until, 0.07));
      if (one.visible) { one.position.y = y + Math.sin(clock * 1.5 + i) * 0.04; one.rotation.set(-0.35, -0.16, 0); }
    });
    asks(t, clock);
    plays(t, clock);
    void during;
    void was;
  };
}
