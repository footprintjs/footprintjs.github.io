/**
 * The plan inside a button. Its lid opens, and in it stands a small flowchart, made of the same blocks as the large one. A press starts it, it runs, and the way back goes
 * from its answer to its first step. Its boxes, its way and its values are those of a recorded run, and the press that started the run is a press of the same record.
 */
import { Group, type Object3D } from 'three';
import { head, line, wide, written } from '../../pictures/kit/hand.ts';
import { BLUE, GOLD, INK, box, cut, drawn, mixed, oneInk, own, pop, put, rounded, sign, size, solid, type Act, type V } from '../ink.ts';
import { ease, lerp, win } from '../math.ts';
import { T, type Told } from '../script.ts';
import type { Line, Spot } from '../strokes.ts';
import { UNIT } from './board.ts';
import { walker } from './feet.ts';
import { D, UP, W } from './screen.ts';
import { FOUND, PALE, arc, beyond, block, type Block } from './steps.ts';

const [WALL, LID] = [0.1, 0.12] as const;
/** The small flowchart is built as large as the other one, and then made small. */
const SMALL = 0.236;
const [BW, BD, BUP] = [2.3, 1.43, 0.8] as const;
const ASKS = [1.35, 0.89] as const;
const PLACES: Readonly<Record<string, Spot>> = { points: [-3.35, 0.35], rule: [-0.1, 0.35], ten: [3.35, 1.45], five: [3.35, -0.75] };
/** Which box an arrow leaves, which one it goes to, and where. */
const LEADS: readonly (readonly [from: Spot, to: Spot])[] = [[[-2.12, 0.35], [-1.56, 0.35]], [[0.72, 0.95], [2.1, 1.43]], [[0.72, -0.25], [2.1, -0.73]]];

export interface Chest extends Block { readonly play: Act; /** When the way back leaves it. */ readonly leaves: number }
export function chest(to: Object3D, name: string, [x, y]: Spot, { boxes, ran, behind, state, rule }: Told['trail']['inside']): Chest {
  const one = put(to, new Group(), [x, y, 0.03]);
  const all = put(one, new Group(), [0, 0, 0.04]); // a little above the screen, so that the line around it is seen from near
  const color = own(BLUE);
  const ink = oneInk('#ffffff');
  const deep = UP - LID;
  const walls = rounded(W, D, 0.14);
  walls.holes.push(rounded(W - 2 * WALL, D - 2 * WALL, 0.08));
  solid(all, cut(walls, deep), color, [0, 0, deep / 2], { line: 0.05 });
  solid(all, box(W - WALL, D - WALL, 0.06, 0.1), color, [0, 0, 0.03], { line: 0 });

  // the lid turns around its far edge, and has the name on both sides
  const lid = put(all, new Group(), [0, D / 2, deep]);
  solid(lid, box(W, D, LID, 0.14), color, [0, -D / 2, LID / 2], { line: 0.05 });
  const parts = name.split(' ');
  const letter = Math.min(1.55, ...parts.map((part) => 92 / wide(part)));
  const named = (on: Object3D, up: number) => drawn(on, parts.flatMap((part, k) => written(part, [0, (k - (parts.length - 1) / 2) * 21 + 5 * letter], letter).map(({ d }): Line => ({ d, color: '#ffffff', wide: 3.1 }))), [0, 0, up], { size: UNIT, ink });
  named(put(lid, new Group(), [0, -D / 2, LID]), 0.025);
  const under = put(lid, new Group(), [0, -D / 2, 0]);
  under.rotation.x = Math.PI;
  named(under, 0.025);

  // the small flowchart comes up to the edge
  const rises = put(all, new Group());
  const chart = put(rises, new Group());
  chart.scale.setScalar(SMALL);
  solid(chart, box((W - 2 * WALL - 0.05) / SMALL, (D - 2 * WALL - 0.05) / SMALL, 0.2, 0.3), '#ffffff', [0, 0, -0.1], { line: 0.03 });
  const place = ([a, b]: Spot): Spot => [a / UNIT, -b / UNIT];
  drawn(chart, LEADS.flatMap(([a, b], i): Line[] => [line([place(a), place(b)], i + 3, 1), head(place(a), place(b))].map((d) => ({ d, color: BLUE, wide: 3.4 }))), [0, 0, 0.02], { size: UNIT });
  const blocks = Object.entries(boxes).map(([id, box_]) => ({ id, ...block(chart, box_, PLACES[id]!, { size: [BW, BD, BUP], unit: UNIT, ...(id === 'rule' ? { asks: ASKS } : {}) }) }));

  // the run: the press starts it, and the code picks each next step
  const on = ([a, b]: Spot) => Object.entries(PLACES).some(([id, [px, py]]) => (id === 'rule' ? Math.abs(a - px) / ASKS[0] + Math.abs(b - py) / ASKS[1] < 1 : Math.abs(a - px) < BW / 2 && Math.abs(b - py) < BD / 2));
  const first = PLACES[ran[0]!]!;
  const { long, reached, play: walks } = walker(chart, [[first[0] - 1, first[1]], ...ran.map((id) => PLACES[id]!)], { stride: 0.48, on, up: BUP, color: '#f0a400', shoe: GOLD });
  const came = Object.fromEntries(ran.map((id, i) => [id, lerp(T.starts, T.worked, reached[i + 1]! / long) - 0.012]));

  // the way back, from the answer of the run to its first step. From there it goes on to the press
  const each = (T.backed - T.backs) * 0.24;
  const found = Object.fromEntries(behind.map((id, i) => [id, T.backs + i * each]));
  const arcs = behind.slice(1).map((id, i) => ({ draw: arc(chart, beyond(PLACES[behind[i]!]!, BD), beyond(PLACES[id]!, BD), BUP), from: found[behind[i]!]! + 0.01, until: found[id]! }));
  const over = (id: string, text: string, [aside, away, up]: V) => {
    const [a, b] = PLACES[id]!;
    const mark = sign(chart, text, [a + aside, b + away, up], { high: 0.5 });
    mark.rotation.x = 0.75;
    return { mark, from: came[id]! + 0.01, up };
  };
  const signs = [over('points', `${state.points} points`, [0, -2.3, 0.5]), over('rule', rule, [1.1, -2.3, 0.5])];

  return {
    one, color, ink, leaves: T.backs + behind.length * each,
    play(t, clock) {
      const shuts = ease.inOut(win(T.away, T.away + 0.08, t));
      const opens = ease.inOut(win(T.opens, T.opens + 0.17, t)) * (1 - shuts);
      lid.rotation.x = -2.2 * opens;
      rises.visible = opens > 0.03;
      if (!rises.visible) return;
      rises.position.z = lerp(0.1, UP - 0.02, ease.out(win(T.opens + 0.07, T.opened, t)) * (1 - shuts));
      for (const { id, one: small, color: face, ink: letters } of blocks) {
        const visited = id in came ? win(came[id]! - 0.01, came[id]! + 0.02, t) : 0;
        const green = id in found ? win(found[id]! - 0.01, found[id]! + 0.03, t) : 0;
        const pales = id in found ? 0 : win(T.backs - 0.05, T.backs + 0.04, t);
        const up = ease.back(win(T.opens + 0.1, T.opened, t));
        small.scale.z = Math.max(0.02, up) * (1 - 0.55 * pales);
        small.position.z = 0.03 - (visited > 0 && visited < 1 ? Math.sin(Math.PI * visited) * 0.14 : 0) + Math.sin(Math.PI * green) * 0.25;
        mixed(face.color, BLUE, GOLD, visited);
        if (green) mixed(face.color, GOLD, FOUND, green);
        if (pales) mixed(face.color, BLUE, PALE, pales);
        mixed(letters.color, '#ffffff', INK, visited * (1 - green));
        if (pales) mixed(letters.color, '#ffffff', '#7584b4', pales);
      }
      walks(win(T.starts, T.worked, t) * long, t > T.starts ? 1 : 0, pop(t, T.starts - 0.04, T.worked + 0.07, 0.05));
      for (const { draw, from, until } of arcs) draw(win(from, until, t), clock);
      signs.forEach(({ mark, from, up }, i) => { size(mark, pop(t, from, T.away, 0.06)); mark.position.z = up + Math.sin(clock * 1.5 + i) * 0.04; });
    },
  };
}
