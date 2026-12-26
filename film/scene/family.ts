/**
 * The family: roads go from the flow, and from the trail beside it, to the libraries. What stands on each island shows what the library does, in its own colour.
 * foottrace is the largest, and it stands in front: from both sides a road ends there, because it opens the records of both.
 */
import { CatmullRomCurve3, CylinderGeometry, Group, Shape, Vector3, type Object3D } from 'three';
import { GOLD, INK, WHITE, ball, box, brick, cut, drawn, draws, paint, pop, put, size, solid, weld, words, type Drawing, type V } from '../ink.ts';
import { ISLES, MIDDLES } from '../isles.ts';
import { clamp, ease, lerp, win } from '../math.ts';
import { T } from '../script.ts';
import type { Line, Spot } from '../strokes.ts';
import { FLOOR } from './floor.ts';
import { prints, stepsAlong } from './feet.ts';
import { robotOf } from './robot.ts';

type Moves = (clock: number) => void;
/** The colour of the way back, as in the parts of the story where somebody asks why. */
const BACK = '#1fb573';
/** The same on the blue ground of foottrace: darker, so that who sees few colours can see it too. */
const BACK_ON_BLUE = '#0b6640';
/** How far the clock leans back, so that it looks at who comes from above. */
const LEANS = -0.42;
const still: Moves = () => {};

/** A cube of JavaScript, with a small flow on it. */
function code(to: Object3D): Moves {
  const one = put(to, new Group());
  solid(one, box(2.1, 2.1, 2.1, 0.3).clone().translate(0, 1.05, 0), '#ffd83a');
  solid(one, brick(0.95, 0.5, 0.95), WHITE, [1.75, 0.25, 0.7]);
  solid(one, brick(0.95, 0.5, 0.95), WHITE, [-0.2, 0.25, 1.95]);
  weld(one);
  words(one, 'JS', 1.15, [0.3, 0.75, 1.07], { color: '#1a1400', weight: 800 });
  one.rotation.y = -0.3;
  return (clock) => { one.position.y = Math.max(0, Math.sin(clock * 1.9)) * 0.18; };
}
/** The way back in time: a large clock whose hands go back, a record behind it, and prints that walk back around both. */
function record(to: Object3D): Moves {
  const one = put(to, new Group());
  solid(one, box(1.9, 2.75, 0.14, 0.12), '#fffdf4', [-0.95, 1.42, -0.55]);
  for (let i = 0; i < 5; i += 1) {
    const color = i === 3 ? BACK : '#a9bbe6';
    const long = [1, 0.8, 1.1, 0.9, 0.7][i]!;
    solid(one, box(0.2, 0.2, 0.03, 0.05), i === 3 ? BACK : '#4b6ebd', [-1.62, 2.4 - i * 0.46, -0.46], { line: 0 });
    solid(one, box(long, 0.18, 0.03, 0.08), color, [-1.4 + long / 2, 2.4 - i * 0.46, -0.46], { line: 0 });
  }
  const middle: V = [0.42, 1.32, 0.1];
  const face = put(one, new Group(), middle);
  face.rotation.x = LEANS;
  solid(face, new CylinderGeometry(1.24, 1.24, 0.34, 40).rotateX(Math.PI / 2), '#2a4688');
  solid(face, new CylinderGeometry(1, 1, 0.03, 40).rotateX(Math.PI / 2), WHITE, [0, 0, 0.18], { line: 0 });
  for (let i = 0; i < 12; i += 1) { const turn = (i / 12) * Math.PI * 2; solid(face, box(0.07, i % 3 ? 0.1 : 0.2, 0.02, 0.02), paint(INK), [Math.sin(turn) * 0.84, Math.cos(turn) * 0.84, 0.2], { line: 0 }).rotation.z = -turn; }
  weld(one);
  const at = put(put(one, new Group(), middle), new Group(), [0, 0, 0.24]);
  at.parent!.rotation.x = LEANS;
  const [long, short] = [0.72, 0.48].map((far) => { const hand = put(at, new Group()); solid(hand, box(0.1, far, 0.03, 0.04), paint(INK), [0, far / 2, 0], { line: 0 }); return hand; });
  const ground = put(to, new Group());
  ground.rotation.x = -Math.PI / 2;
  const round = Array.from({ length: 49 }, (_, i): Spot => [Math.cos((i / 48) * Math.PI * 2) * 1.8, Math.sin((i / 48) * Math.PI * 2) * 1.8]);
  const steps = stepsAlong(round, (Math.PI * 2 * 1.8) / 18, 0.14).steps.slice(0, 18);
  const walks = prints(ground, steps, 0.5, BACK_ON_BLUE, 0.02);
  return (clock) => {
    long!.rotation.z = clock * 1.9;
    short!.rotation.z = clock * 0.32;
    walks((_, i) => clamp(1 - (((clock * 2.6 - i) % steps.length) + steps.length) % steps.length / 11));
  };
}
function agent(to: Object3D): Moves {
  const one = put(to, new Group());
  const move = robotOf(one, '#fff6df', '#ffd57a');
  one.scale.setScalar(0.56);
  one.rotation.y = -0.25;
  return (clock) => { move({ turn: Math.sin(clock * 0.8) * 0.35, nod: 0, doubt: Math.max(0, Math.sin(clock * 0.5)) * 0.5, points: 0 }, clock); };
}
/** An app with two pointers in it: one of a person, and one of an agent. */
function app(to: Object3D): Moves {
  const one = put(to, new Group());
  one.rotation.y = -0.18;
  solid(one, box(3.2, 2.35, 0.2, 0.2), WHITE, [0, 1.45, 0]);
  solid(one, box(3.1, 0.45, 0.04, 0.12), '#17898a', [0, 2.38, 0.11], { line: 0 });
  for (const [i, color] of ['#ffc83a', '#ff9a83', '#ffffff'].entries()) solid(one, ball(0.09, 10), color, [-1.32 + i * 0.27, 2.38, 0.16], { line: 0 });
  for (const [x, y, w, color] of [[-0.75, 1.65, 1.1, '#83ece6'], [0.7, 1.65, 1.1, '#d7f6f4'], [-0.75, 0.85, 1.1, '#d7f6f4'], [0.7, 0.85, 1.1, '#17898a']] as const) solid(one, box(w, 0.55, 0.05, 0.14), color, [x, y, 0.11], { line: 0.02 });
  weld(one);
  const tip = new Shape([[0, 0], [0, -1], [0.26, -0.77], [0.44, -1.16], [0.62, -1.07], [0.45, -0.7], [0.78, -0.7]].map(([x, y]) => new Vector3(x, y) as never));
  const [mine, its] = [INK, '#ff8a1f'].map((color) => { const pointer = put(one, new Group(), [0, 0, 0.42]); solid(pointer, cut(tip, 0.1), color === INK ? '#ffffff' : color, [0, 0, 0], { line: 0.05 }); pointer.scale.setScalar(0.78); return pointer; });
  return (clock) => {
    const [a, b] = [(Math.sin(clock * 0.9) + 1) / 2, (Math.sin(clock * 1.1 + 2) + 1) / 2];
    mine!.position.set(lerp(-0.9, 0.55, ease.inOut(a)), lerp(1.75, 0.95, ease.inOut(a)), 0.4);
    its!.position.set(lerp(0.95, -0.55, ease.inOut(b)), lerp(1.8, 1.02, ease.inOut(b)), 0.52);
  };
}
function chart(to: Object3D): Moves {
  const shape = box(0.62, 1, 0.62, 0.1).translate(0, 0.5, 0);
  const bars = ['#b795ff', '#8156dc', GOLD, '#5b2fb0'].map((color, i) => solid(to, shape, color, [-1.2 + i * 0.8, 0, i % 2 ? -0.15 : 0.15]));
  return (clock) => bars.forEach((bar, i) => { bar.scale.y = [1.3, 2.1, 2.9, 1.7][i]! + Math.sin(clock * 1.3 + i * 1.4) * 0.32; });
}
function clapper(to: Object3D): Moves {
  const one = put(to, new Group());
  one.rotation.y = -0.22;
  const still_ = put(one, new Group());
  solid(still_, box(3, 1.85, 0.26, 0.1), '#c94a86', [0, 1, 0]);
  solid(still_, brick(2.6, 0.1, 0.03), WHITE, [0, 1.42, 0.14], { line: 0 });
  solid(still_, brick(1.5, 0.1, 0.03), WHITE, [-0.55, 1.12, 0.14], { line: 0 });
  solid(still_, new CylinderGeometry(0.34, 0.34, 0.04, 3).rotateX(Math.PI / 2).rotateZ(-Math.PI / 2), GOLD, [0.86, 0.62, 0.15], { line: 0.03 });
  weld(still_);
  const top = put(one, new Group(), [-1.5, 1.98, 0]);
  solid(top, brick(3, 0.42, 0.28), WHITE, [1.5, 0.21, 0]);
  for (let i = 0; i < 4; i += 1) solid(top, cut(new Shape([[0, 0], [0.36, 0], [0.6, 0.42], [0.24, 0.42]].map(([x, y]) => new Vector3(x, y) as never)), 0.3), paint(INK), [0.12 + i * 0.72, 0, 0], { line: 0 });
  weld(top);
  return (clock) => { const beat = (clock * 0.55) % 1; top.rotation.z = beat < 0.12 ? 0.55 * (1 - beat / 0.12) : 0.55 * ease.inOut(win(0.3, 0.85, beat)); };
}
/** A house from a plan, and next to it a small shop that is built on it. */
function house(to: Object3D): Moves {
  const one = put(to, new Group());
  solid(one, brick(2, 1.6, 1.7), '#e5f5ff', [-0.6, 0.8, -0.3]);
  const roof = new Shape([[-1.25, 0], [1.25, 0], [0, 1.15]].map(([x, y]) => new Vector3(x, y) as never));
  solid(one, cut(roof, 2), '#2f8dbd', [-0.6, 1.6, -0.3]);
  solid(one, brick(0.5, 0.92, 0.06), '#17648c', [-0.95, 0.46, 0.57], { line: 0.03 });
  solid(one, brick(0.52, 0.5, 0.06), '#8fd0f5', [-0.15, 0.95, 0.57], { line: 0.03 });
  solid(one, brick(1.35, 0.95, 1), '#fff3ee', [1.35, 0.475, 1]);
  solid(one, brick(0.85, 0.42, 0.05), '#f4c9c7', [1.35, 0.42, 1.52], { line: 0.025 });
  for (let i = 0; i < 4; i += 1) solid(one, cut(new Shape([[0, 0], [0.4, 0], [0.4, 0.42], [0, 0.42]].map(([x, y]) => new Vector3(x, y) as never)), 0.05), i % 2 ? WHITE : '#e08d92', [0.55 + i * 0.4, 0.85, 1.62], { line: 0.025 }).rotation.x = -0.6;
  weld(one);
  return still;
}

const STANDS: Readonly<Record<string, (to: Object3D) => Moves>> = { footprintjs: code, foottrace: record, agentfootprint: agent, hcifootprint: app, vizfootprint: chart, storyreel: clapper, blueprint: house };

export interface Family {
  readonly play: (t: number, clock: number) => void;
  /** The places of the names, just in front of each island. */
  readonly names: () => readonly { readonly id: string; readonly at: V; readonly there: number }[];
}
/** When the family comes: first what is built on the flow, then the trail with its own, and at last foottrace, where the records go. */
const COMES = { flow: 0.05, trail: 0.17, reads: 0.3 } as const;

/** A road from one place to another, with footprints that go out on it. `free`: how far from the middle of the last place it ends. Both ends are below the edge of what lies there. */
function road(to: Object3D, from: Spot, until: Spot, starts: number, bends: number, free: number) {
  const [dx, dz] = [until[0] - from[0], until[1] - from[1]];
  const far = Math.hypot(dx, dz);
  const [ux, uz] = [dx / far, dz / far];
  const [first, last] = [1.6, far - free];
  // it bends a little
  const curve = new CatmullRomCurve3([[first, 0], [lerp(first, last, 0.55), bends], [last, 0]].map(([along, off]) => new Vector3(from[0] + ux * along! - uz * off!, 0, from[1] + uz * along! + ux * off!)));
  const points = curve.getSpacedPoints(26);
  const side = (off: number): Spot[] => points.map((p, k) => { const [a, b] = [points[Math.max(0, k - 1)]!, points[Math.min(points.length - 1, k + 1)]!]; const long = Math.hypot(b.x - a.x, b.z - a.z); return [p.x - ((b.z - a.z) / long) * off, p.z + ((b.x - a.x) / long) * off]; });
  const path = (spots: readonly Spot[]) => spots.map(([a, b], k) => `${k ? 'L' : 'M'}${a.toFixed(3)} ${b.toFixed(3)}`).join('');
  const lay = (d: string, wide: number, up: number, ink: Drawing['material']) => { const one = drawn(to, [{ d, color: INK, wide } satisfies Line], [0, up, 0], { ink }); one.rotation.x = -Math.PI / 2; return one; };
  const lines = [lay(path(side(0)), 1.5, 0.015, FLOOR.road), lay(path(side(0.78)), 0.09, 0.022, FLOOR.ink), lay(path(side(-0.78)), 0.09, 0.022, FLOOR.ink)];
  const { steps, long } = stepsAlong(side(0).map(([a, b]) => [a, -b] as const), 0.72, 0.2);
  const ground = put(to, new Group());
  ground.rotation.x = -Math.PI / 2;
  const goes = prints(ground, steps, 0.62, '#f0a400', 0.035);
  return (t: number) => {
    const laid = ease.inOut(win(starts, starts + 0.22, t));
    for (const line of lines) { line.visible = laid > 0; draws(line, laid); }
    goes(({ far: at }) => (at < long * win(starts + 0.05, starts + 0.3, t) ? 1 : 0));
  };
}

export function family(to: Object3D, narrow: boolean): Family {
  const all = put(to, new Group());
  const at = ({ wide, narrow: high }: { readonly wide: Spot; readonly narrow: Spot }) => (narrow ? high : wide);
  const isles = ISLES.map((isle, i) => {
    const [x, z] = at(isle);
    const large = isle.large ?? 1;
    const starts = T.away + (isle.of ? COMES[isle.of] + (i % 4) * 0.022 : COMES.reads);
    const from = [...(isle.of ? [MIDDLES[isle.of]] : []), ...(isle.reads ?? []).map((whose) => ISLES.find(({ id }) => id === whose)!)];
    const roads = from.map((place, k) => road(all, at(place), [x, z], starts, (i + k) % 2 ? 0.9 : -0.9, 1.6 * large));
    const island = put(all, new Group(), [x, 0, z]);
    const disc = put(island, new Group());
    solid(disc, new CylinderGeometry(2.15, 2.3, 0.4, 44), isle.color, [0, 0.2, 0], { line: 0.06 });
    weld(disc);
    const stands = put(island, new Group(), [0, 0.4, 0]);
    return { isle, island, stands, moves: STANDS[isle.id]!(stands), roads, starts, x, z, i, large };
  });
  let shown: { id: string; at: V; there: number }[] = [];
  return {
    play(t, clock) {
      all.visible = t > T.away;
      shown = [];
      if (!all.visible) return;
      for (const { id, wide, narrow: high } of Object.values(MIDDLES)) { const [x, z] = at({ wide, narrow: high }); shown.push({ id, at: [x, 0.1, z + 3], there: win(T.there - 0.02, T.there + 0.06, t) }); }
      for (const { isle, island, stands, moves, roads, starts, x, z, i, large } of isles) {
        for (const lay of roads) lay(t);
        size(island, pop(t, starts + 0.14, Infinity, 0.13) * 1.14 * large);
        if (island.visible) { size(stands, pop(t, starts + 0.19, Infinity, 0.13)); moves(clock + i * 1.7); }
        shown.push({ id: isle.id, at: [x, 0.1, z + 2.7 * large], there: win(starts + 0.24, starts + 0.32, t) });
      }
    },
    names: () => shown,
  };
}
