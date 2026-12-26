/** The usual way: the steps are cut out of the board and go into different files, and the arrows between them fall down. */
import { CatmullRomCurve3, Group, Shape, Vector3, type Object3D } from 'three';
import { BLUE, INK, WHITE, box, brick, cut, drawn, flat, put, rounded, size, solid, unfold, weld, words, type Act } from '../ink.ts';
import { closed, line, wide, written } from '../../pictures/kit/hand.ts';
import { ease, lerp, win } from '../math.ts';
import { FILES_AT, T, type Told } from '../script.ts';
import type { Line, Spot } from '../strokes.ts';
import { STANDS, UNIT, lineOf, onBoard } from './board.ts';

const [W, H, BAND] = [5, 4.9, 0.95] as const;
const KINDS: Readonly<Record<string, readonly [strong: string, soft: string]>> = { control: ['#a86b00', '#ffe29a'], model: ['#14844f', '#bff0d4'], service: ['#c23a24', '#ffcdbf'], view: ['#6a41c2', '#dccfff'] };
/** Half of a box on the board, and half of the decision, in its own units. */
const [BOX, ASKS] = [[59, 38], [68, 45]] as const;

/** Where a step stands in its file. */
interface Slot { readonly at: Vector3; readonly turn: number; readonly when: number }

export function files(to: Object3D, { marks, places, files: all }: Told): Act {
  const slots: Record<string, Slot> = {};
  let n = 0;
  const steps = all.reduce((sum, file) => sum + file.steps.length, 0);
  const windows = all.map(({ name, kind, steps: own }, i) => {
    const [x, z, turn] = FILES_AT[i]!;
    const [strong, soft] = KINDS[kind]!;
    const stand = put(to, new Group(), [x, 0.02, z]);
    stand.rotation.y = turn;
    const one = put(stand, new Group());
    const plate = put(one, new Group());
    solid(plate, box(W, H, 0.12, 0.16), WHITE, [0, H / 2, 0], { line: 0.05 });
    const top = new Shape().moveTo(-W / 2, 0).lineTo(W / 2, 0).lineTo(W / 2, BAND - 0.16).absarc(W / 2 - 0.16, BAND - 0.16, 0.16, 0, Math.PI / 2, false).lineTo(-W / 2 + 0.16, BAND).absarc(-W / 2 + 0.16, BAND - 0.16, 0.16, Math.PI / 2, Math.PI, false);
    solid(plate, cut(top, 0.03), soft, [0, H - BAND, 0.075], { line: 0 });
    weld(plate);
    // its name from the marker, and what else stands in such a file
    const letter = Math.min(0.046, (W - 0.7) / wide(name));
    drawn(one, written(name, [0, 0]).map(({ d }): Line => ({ d, color: INK, wide: 1.6 })), [-W / 2 + 0.3 + (wide(name) * letter) / 2, H - BAND + 0.27, 0.1], { size: letter });
    drawn(one, [{ d: line([[-W / 2, 0], [W / 2, 0]], i + 3, 0.02), color: INK, wide: 0.05 }], [0, H - BAND, 0.1]);
    const alone = own.length === 1;
    const rest = (alone ? [[0.3, 2.6], [0.62, 3.3], [0.62, 1.8], [0.3, 1]] : [[0.3, 1.5], [0.8, 2.3], [0.8, 1.7], [0.8, 2.8]]).map(([from, long], k): Line => { const y = [0.5, alone ? 1.05 : 1.45, alone ? 2.4 : 2.4, alone ? 3 : 3.4][k]!; return { d: `M${-W / 2 + from!} ${y}L${-W / 2 + from! + long!} ${y}`, color: '#d5dcec', wide: 0.13 }; });
    drawn(one, rest, [0, H - BAND, 0.085]);
    const code = own.map(({ id, name: call }, k) => {
      const y = H - BAND - (alone ? 1.72 : 0.96 + k * 0.96);
      const word = words(one, call, 0.48, [-W / 2 + 0.55, y, 0.1], { color: strong, mono: true, from: 'left' });
      const at = new Vector3(-W / 2 + 0.55 + word.wide / 2, y, 0.25).applyAxisAngle(new Vector3(0, 1, 0), turn).add(new Vector3(x, 0, z));
      slots[id] = { at, turn, when: lerp(T.cut + 0.2, T.lands - 0.02, n / (steps - 1)) };
      n += 1;
      return { word, id };
    });
    return { stand, one, code, from: T.cut + 0.05 + i * 0.05 };
  });

  // each step on a card of its own, over the place where it was drawn
  const cards = Object.entries(places).map(([id, place], i) => {
    const [u, v] = onBoard(place);
    const start = new Vector3(u, STANDS + v, 0.06);
    const one = put(to, new Group(), start.toArray());
    const asks = id === 'rule';
    const [w, h] = (asks ? ASKS : BOX).map((half) => half * 2 * UNIT) as [number, number];
    const shape = asks ? new Shape().moveTo(0, h / 2).lineTo(-w / 2, 0).lineTo(0, -h / 2).lineTo(w / 2, 0) : rounded(w, h, 0.05);
    solid(one, cut(shape, 0.035), WHITE, [0, 0, 0], { line: 0 });
    drawn(one, marks.filter(({ of }) => of === id).map(lineOf), [0, 0, 0.024], { size: UNIT, place: ([x, y]) => [(x - place[0]) * UNIT, (place[1] - y) * UNIT] });
    const { at, turn, when } = slots[id]!;
    // it comes to the eye first, and then goes to its file
    const way = new CatmullRomCurve3([start, start.clone().add(new Vector3(0.6 + i * 0.12, 0.7 + (i % 2) * 0.5, 2.4)), new Vector3(lerp(start.x, at.x, 0.5), 7.2 + (i % 3) * 0.7, 5.4 - (i % 2) * 1.6), at.clone().add(new Vector3(0, 1.5, 2.2)), at], false, 'centripetal');
    return { one, way, when, turn, i };
  });

  // what is left over falls down, and it stays there
  const left = marks.filter(({ of }) => of === 'ways').map(lineOf);
  const pairs: Line[][] = [];
  for (const each of left) { if (/^M\S+ \S+C/.test(each.d) && each.color === BLUE) pairs.push([each]); else pairs.at(-1)!.push(each); }
  const arrows = pairs.map((lines, i) => {
    const spots = lines[0]!.d.match(/-?[\d.]+ -?[\d.]+/g)!.map((pair) => pair.split(' ').map(Number) as unknown as Spot);
    const middle: Spot = [(spots[0]![0] + spots.at(-1)![0]) / 2, (spots[0]![1] + spots.at(-1)![1]) / 2];
    const [x, y] = onBoard(middle);
    const one = put(to, new Group());
    drawn(one, lines, [0, 0, 0], { size: UNIT, place: ([a, b]) => [(a - middle[0]) * UNIT, (middle[1] - b) * UNIT] });
    return { one, from: new Vector3(x, STANDS + y, 0.05), to: new Vector3(x * 0.85 + (i % 2 ? 0.7 : -0.5), 0.05 + i * 0.004, 2.1 + (i % 3) * 0.9), turn: (i % 2 ? -1 : 1) * (0.7 + i * 0.5), when: T.cut + 0.04 + i * 0.035 };
  });
  const note = put(to, new Group());
  solid(note, brick(2.05, 1.7, 0.02), '#ffe07a', [0, 0, 0], { line: 0.02 });
  drawn(note, marks.filter(({ of }) => of === 'note').map(lineOf), [0, 0, 0.02], { size: UNIT, place: ([x, y]) => [(x + 6) * UNIT, (216 - y) * UNIT] });
  const [nx, ny] = onBoard([-6, 216]);
  const falls = [...arrows, { one: note, from: new Vector3(nx, STANDS + ny, 0.06), to: new Vector3(nx + 0.3, 0.04, 2.6), turn: 0.5, when: T.cut + 0.13 }];

  void flat;
  return (t, clock) => {
    const gone = t > T.lies + 0.1;
    windows.forEach(({ stand, one, code, from }) => {
      stand.visible = !gone && t > from;
      if (!stand.visible) return;
      unfold(one, ease.back(win(from, from + 0.22, t)));
      for (const { word, id } of code) { const there = win(slots[id]!.when - 0.02, slots[id]!.when + 0.05, t); word.visible = there > 0; word.material.opacity = there; }
    });
    for (const { one, way, when, turn, i } of cards) {
      const begins = T.cut + i * 0.012;
      one.visible = t > T.cut && t < when;
      if (!one.visible) continue;
      const u = win(begins, when, t);
      const goes = ease.inOut(u) * 0.55 + u * 0.45;
      way.getPoint(goes, one.position);
      const swings = Math.sin(Math.PI * u);
      one.rotation.set(Math.sin(u * 7 + i) * 0.55 * swings, turn * u + Math.sin(u * 6 + i * 2) * 0.7 * swings, Math.sin(u * 5 + i * 1.7) * 0.4 * swings + Math.sin(clock * 2 + i) * 0.03 * swings);
      size(one, lerp(1, 0.2, ease.in(win(0.72, 1, u))) * (1 + 0.16 * Math.sin(Math.PI * win(0, 0.5, u))));
    }
    for (const { one, from, to: end, turn, when } of falls) {
      one.visible = t > T.cut && !gone;
      if (!one.visible) continue;
      const u = win(when, when + 0.32, t);
      one.position.set(lerp(from.x, end.x, u), lerp(from.y, end.y, ease.in(u)), lerp(from.z, end.z, ease.out(u)));
      one.rotation.set((-Math.PI / 2) * ease.inOut(u), 0, turn * u);
    }
  };
}
