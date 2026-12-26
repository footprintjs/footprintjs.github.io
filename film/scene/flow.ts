/** Our way: every box that was drawn becomes a block, which is a step of the code. The flow runs and keeps its record, and the record is walked back from the answer. */
import type { MeshBasicMaterial, Object3D } from 'three';
import { BLUE, GOLD, INK, RED, box, fade, flat, mixed, pop, sign, size, solid, words, type Act, type V } from '../ink.ts';
import { ease, lerp, win } from '../math.ts';
import { T, type Told } from '../script.ts';
import type { Spot } from '../strokes.ts';
import { HIGH, UNIT, onBoard } from './board.ts';
import { walker } from './feet.ts';
import { person } from './person.ts';
import { ROW, code, plate } from './plate.ts';
import { FOUND, PALE, arc, beyond, block } from './steps.ts';

/** How large a block is, and half of the decision. */
const [W, D, UP] = [106 * UNIT, 66 * UNIT, 0.8] as const;
const ASKS = [62 * UNIT, 41 * UNIT] as const;
const STEP = 0.48;
/** Where the sign of a step is, seen from the middle of its block: across, up, and nearer to the eye. */
const BESIDE: Readonly<Record<string, V>> = { find: [0.1, UP + 1.6, -0.3], points: [-2.35, UP + 0.1, 0.3], rule: [0.8, UP + 1.45, -1], no: [-2.45, UP + 0.1, 0.3] };
/** Where a place of the board is in the world, once the board lies on the floor. */
const lying = ([x, y]: Spot, up = 0): V => [x, 0.3 + up, -y];

/** What stands behind the flow: the code on one side, and on the other side the record that the run leaves. */
function sheet(to: Object3D, { boxes, calls, ran, behind, state }: Told, came: readonly number[], found: Readonly<Record<string, number>>): Act {
  const [wide, high] = [8.7, 4.1] as const;
  const { stand, sides: [front, behindIt], rowAt, title, play } = plate(to, [0, 0.05, -HIGH / 2 - 1.5], [wide, high]);
  title(front, 'The code', '#cfe0ff');
  const lines = calls.map(({ before, name }, i) => code(front, { before, name, after: '\', …)' }, [-wide / 2 + 0.4 + (before.startsWith('.') ? 0.45 : 0), rowAt(i), 0.09]));
  title(behindIt, 'The record', '#ffe29a');
  const left: Readonly<Record<string, string>> = { asked: `order: ${state.order}`, find: `daysAgo: ${state.daysAgo}`, points: `points: ${state.points}`, rule: 'decided: no', no: `answer: ${state.answer}` };
  const record = ran.map((id, i) => {
    const y = rowAt(i) - i * 0.06;
    const lit = solid(behindIt, box(wide - 0.5, ROW * 0.94, 0.02, 0.1), flat('#bdf0d3', { transparent: true }), [0, y, 0.082], { line: 0, shadow: false });
    return { id, lit, all: [words(behindIt, `${i + 1}`, 0.34, [-wide / 2 + 0.6, y, 0.1], { color: '#a86b00' }), words(behindIt, boxes[id]!, 0.38, [-wide / 2 + 1.05, y, 0.1], { from: 'left' }), words(behindIt, left[id]!, 0.34, [0.5, y, 0.1], { from: 'left', mono: true, color: '#3c4a80', weight: 600 })] };
  });
  return (t) => {
    stand.visible = t > T.lies && t < T.goes + 0.2;
    if (!stand.visible) return;
    play(ease.back(win(T.lies + 0.06, T.down + 0.04, t)) * (1 - ease.inOut(win(T.goes, T.goes + 0.18, t))), ease.inOut(win(T.built + 0.03, T.runs + 0.04, t)));
    lines.forEach((parts, i) => { const there = win(0, 0.05, t - lerp(T.builds, T.built - 0.06, i / (lines.length - 1))); for (const part of parts) fade(part, there); });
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
    return { id, ...block(face, name, spot(id), { size: [W, D, UP], unit: UNIT, ...(id === 'rule' ? { asks: ASKS } : {}) }), from: lerp(T.builds, T.built - 0.06, i / (Object.keys(boxes).length - 1)) };
  });

  // the way of the run, over the blocks
  const first = spot(ran[0]!);
  const onBlock = ([x, y]: Spot) => ran.some((id) => { const [bx, by] = spot(id); return id === 'rule' ? Math.abs(x - bx) / ASKS[0] + Math.abs(y - by) / ASKS[1] < 1 : Math.abs(x - bx) < W / 2 && Math.abs(y - by) < D / 2; });
  const { long, reached, play: walks } = walker(face, [[first[0] - 1.9, first[1]], ...ran.map(spot)], { stride: STEP, on: onBlock, up: UP, color: '#f0a400', shoe: GOLD });
  const [begins, ends] = [T.runs + 0.02, T.answered - 0.04];
  const walked = (t: number) => win(begins, ends, t) * long;
  /** When the run is at each step. */
  const came = ran.map((_, i) => lerp(begins, ends, reached[i + 1]! / long) - 0.02);

  // the way back
  const each = (T.walked - T.walks - 0.04) / (behind.length - 1);
  const found = Object.fromEntries(behind.map((id, i) => [id, T.walks + i * each]));
  // the decision stands right behind its answer. There the way goes along the right side of both
  const touches = (id: string, other: string): Spot => { const [x, y] = spot(id); return Math.abs(x - spot(other)[0]) > W / 2 ? beyond([x, y], D) : id === 'rule' ? [x + 0.82, y + 0.12] : beyond([x + 0.62, y], D); };
  const arcs = behind.slice(1).map((id, i) => ({ draw: arc(face, touches(behind[i]!, id), touches(id, behind[i]!), UP), from: found[behind[i]!]! + 0.02, until: found[id]! }));

  const asks = person(to, { stays: [{ at: [6.35, 0, 3.5], turn: -0.42, comes: T.asks - 0.14, until: T.walked - 0.04 }], says: [{ text: 'Why?', from: T.asks, until: T.walked }] });
  const plays = sheet(to, told, came, found);
  const above = (id: string, text: string, from: number, until: number, color?: string) => {
    // beside its block, so that the names and the way back stay free
    const [aside, up, nearer] = BESIDE[id]!;
    const [x, y, z] = lying(spot(id), up);
    return { one: sign(to, text, [x + aside, y, z + nearer], color ? { color } : {}), from, until, y };
  };
  const signs = [
    above('find', `${state.daysAgo} days ago`, came[1]!, came[2]! + 0.1), above('points', `${state.points} points`, came[2]!, came[3]! + 0.1), above('rule', 'no', came[3]!, came[4]! + 0.1, RED), above('no', state.answer, came[4]!, T.goes),
    above('rule', `${state.daysAgo} days > 30`, found['rule']!, T.goes), above('find', `${state.daysAgo} days ago`, found['find']!, T.goes),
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
      if (green) mixed(color.color, GOLD, FOUND, green);
      if (pales) mixed(color.color, visited ? GOLD : BLUE, PALE, pales);
      mixed((ink as MeshBasicMaterial).color, '#ffffff', INK, visited * (1 - green));
      if (pales) mixed(ink.color, visited ? INK : '#ffffff', '#7584b4', pales);
    }
    const runs = t > begins - 0.05 && t < T.asks;
    walks(walked(t), t > begins && t < T.away + 0.3 ? 1 : 0, runs ? pop(t, begins - 0.06, T.asks, 0.06) : 0);
    for (const { draw, from, until } of arcs) draw(win(from, until, t), clock);
    signs.forEach(({ one, from, until, y }, i) => {
      size(one, pop(t, from, until, 0.07));
      if (one.visible) { one.position.y = y + Math.sin(clock * 1.5 + i) * 0.04; one.rotation.set(-0.35, -0.16, 0); }
    });
    asks(t, clock);
    plays(t, clock);
  };
}
