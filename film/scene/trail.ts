/**
 * The other way to work, told as the flow is: first the code, then the run and its record, and then the way back. Here nobody drew a plan. The code only names the buttons of a screen,
 * a person presses what they like, and later an agent uses the same screen. The code, the presses and the way back are those of a recorded run.
 */
import { CatmullRomCurve3, Group, Vector3, type MeshBasicMaterial, type Object3D } from 'three';
import { BLUE, GOLD, INK, RED, box, fade, flat, mixed, pop, put, rod, sign, size, solid, weld, words, type Act } from '../ink.ts';
import { ease, lerp, win } from '../math.ts';
import { T, type Told } from '../script.ts';
import type { Spot } from '../strokes.ts';
import { UNIT } from './board.ts';
import { walker } from './feet.ts';
import { person } from './person.ts';
import { ROW, code, plate } from './plate.ts';
import { robotOf } from './robot.ts';
import { FOUND, PALE, arc, block } from './steps.ts';

const [WIDE, HIGH, BAR] = [10.4, 7, 0.8] as const;
const [W, D, UP] = [2.45, 1.5, 0.62] as const;
const TEAL = '#17898a';
/** Where the buttons are on the screen, seen from above: to the right, and away from the reader. */
const PLACES: Readonly<Record<string, Spot>> = { 'open-order': [-3.1, 0.85], 'see-photos': [0.75, 1.1], 'write-note': [-2.35, -2.05], 'send-voucher': [2.95, -1.55] };
/** Where they go on their way to each button. Nobody planned it, so they turn round and look at other things too. */
const STROLLS: Readonly<Record<string, readonly Spot[]>> = {
  'open-order': [[-4.85, -3], [-4.75, -1.6], [-4.95, -0.3]], 'see-photos': [[-1.6, -0.2], [-0.8, 1.3]], 'write-note': [[3.1, 1.3], [3.6, 0.2], [1.7, -0.5], [0.3, -0.3], [0.1, -1.6]],
  'send-voucher': [[4.95, -2.9], [4.8, -1.3], [4.7, 0.1], [3.6, 0.1]],
};
const WHO = { user: { color: BLUE, says: 'you' }, agent: { color: RED, says: 'agent' } } as const;
/** Where the two of them stand: beside the screen, or in front of it when the window is higher than wide. */
const STANDS = { wide: { you: [-5.75, 0, 4.4], agent: [6.4, 0, 3.3] }, narrow: { you: [-3, 0, 8.3], agent: [3.7, 0, 8.3] } } as const;
/** When the code names a button. The button comes with it. */
const named = (i: number, all: number) => lerp(T.names, T.named - 0.06, i / (all - 1));
const inside = ([x, y]: Spot, [bx, by]: Spot) => Math.abs(x - bx) < W / 2 && Math.abs(y - by) < D / 2;

/** What stands behind the screen: the code on one side, and on the other side the record that grows with each press. */
function sheet(to: Object3D, { buttons, calls, presses, behind }: Told['trail'], came: readonly number[], found: Readonly<Record<string, number>>): (t: number) => void {
  const [wide, high] = [9.2, 3.6] as const;
  const { stand, sides: [front, behindIt], rowAt, title, play } = plate(to, [0, 0.05, -HIGH / 2 - 1.3], [wide, high]);
  title(front, 'The code', '#cfe0ff');
  const lines = calls.map(({ before, name, when }, i) => code(front, { before, name, after: when ? '\', when: …' : '\', …' }, [-wide / 2 + 0.35, rowAt(i) - i * 0.08, 0.09]));
  title(behindIt, 'The record', '#ffe29a');
  const rows = presses.map(({ button, by, wrote }, i) => {
    const y = rowAt(i) - i * 0.08;
    const lit = solid(behindIt, box(wide - 0.5, ROW * 0.94, 0.02, 0.1), flat('#bdf0d3', { transparent: true }), [0, y, 0.082], { line: 0, shadow: false });
    const [key, value] = Object.entries(wrote).at(-1)!;
    const { color, says } = WHO[by];
    const at = (x: number) => [-wide / 2 + x, y, 0.1] as const;
    return { button, lit, all: [words(behindIt, `${i + 1}`, 0.34, at(0.6), { color: '#a86b00' }), words(behindIt, says, 0.36, at(1), { from: 'left', color }), words(behindIt, buttons[button]!, 0.36, at(2.35), { from: 'left' }), words(behindIt, `${key}: ${value}`, 0.31, at(5.05), { from: 'left', mono: true, color: '#3c4a80', weight: 600 })] };
  });
  return (t) => {
    stand.visible = t > T.shows && t < T.away + 0.2;
    if (!stand.visible) return;
    play(ease.back(win(T.shows + 0.08, T.shown + 0.04, t)) * (1 - ease.inOut(win(T.away, T.away + 0.18, t))), ease.inOut(win(T.turns, T.wanders + 0.03, t)));
    lines.forEach((parts, i) => { for (const part of parts) fade(part, win(0, 0.05, t - named(i, lines.length))); });
    rows.forEach(({ button, lit, all }, i) => {
      const there = win(0, 0.04, t - came[i]!);
      const pales = behind.includes(button) ? 0 : win(T.follows, T.follows + 0.08, t);
      for (const word of all) fade(word, there * (1 - 0.72 * pales));
      fade(lit as unknown as { visible: boolean; material: MeshBasicMaterial }, behind.includes(button) ? win(0, 0.05, t - found[button]!) : 0);
    });
  };
}

export function trail(to: Object3D, [x, z]: Spot, { trail: told }: Told, narrow: boolean): Act {
  const { buttons, presses, behind, needs } = told;
  const all = put(to, new Group(), [x, 0, z]);
  const face = put(all, new Group(), [0, 0.3, 0]);
  face.rotation.x = -Math.PI / 2;
  const panel = put(face, new Group());
  solid(panel, box(WIDE + 0.4, HIGH + 0.4, 0.26, 0.5), TEAL, [0, 0, -0.17]);
  solid(panel, box(WIDE, HIGH, 0.08, 0.3), '#ffffff', [0, 0, -0.04], { line: 0.02 });
  solid(panel, box(WIDE - 0.1, BAR, 0.02, 0.26), '#cdeceb', [0, HIGH / 2 - BAR / 2 - 0.05, 0.006], { line: 0, shadow: false });
  ['#ff8f7a', GOLD, '#7ccf9f'].forEach((color, i) => solid(panel, rod(0.15, 0.05).rotateX(Math.PI / 2), color, [-WIDE / 2 + 0.55 + i * 0.48, HIGH / 2 - BAR / 2 - 0.05, 0.03], { line: 0, shadow: false }));
  solid(panel, box(4.4, 0.4, 0.02, 0.2), '#ffffff', [0.4, HIGH / 2 - BAR / 2 - 0.05, 0.022], { line: 0, shadow: false });
  weld(panel);

  const keys = Object.entries(buttons).map(([id, name], i) => ({ id, ...block(face, name, PLACES[id]!, { size: [W, D, UP], unit: UNIT }), from: named(i, Object.keys(buttons).length) }));
  const on = (spot: Spot) => Object.values(PLACES).some((place) => inside(spot, place));

  // each goes their own way: first the person, and later the agent
  const came: number[] = [];
  const walks = ([['user', T.wanders, T.wandered], ['agent', T.joins, T.joined]] as const).map(([who, begins, ends]) => {
    const mine = presses.flatMap(({ button, by }, i) => (by === who ? [{ button, i }] : []));
    const places = mine.flatMap(({ button }) => [...STROLLS[button]!, PLACES[button]!]);
    const curve = new CatmullRomCurve3(places.map(([a, b]) => new Vector3(a, b, 0)), false, 'catmullrom', 0.5);
    const spots = curve.getPoints(places.length * 14).map((p): Spot => [p.x, p.y]);
    const { long, reached, play } = walker(face, spots, { stride: 0.46, on, up: UP, color: WHO[who].color, shoe: WHO[who].color });
    // when they are at each button
    for (const { button, i } of mine) {
      const near = spots.reduce((best, [a, b], k) => { const far = Math.hypot(a - PLACES[button]![0], b - PLACES[button]![1]); return far < best.far ? { far, k } : best; }, { far: Infinity, k: 0 });
      came[i] = lerp(begins, ends, reached[near.k]! / long) - 0.01;
    }
    return { begins, ends, long, play };
  });
  const pressed = Object.fromEntries(presses.map(({ button }, i) => [button, came[i]!]));
  /** From when on a button can be pressed: at once, or when the record has what it needs. */
  const opens = Object.fromEntries(Object.keys(buttons).map((id) => [id, id === needs.button ? pressed[presses.find(({ wrote }) => wrote[needs.key] === needs.value)!.button]! + 0.05 : 0]));

  // the way back: from the side of a button to the side of the next one, so that their names stay free
  const side = (from: string, to_: string): Spot => { const [[x1, y1], [x2, y2]] = [PLACES[from]!, PLACES[to_]!]; const u = (W / 2 - 0.16) / Math.abs(x2 - x1); return [lerp(x1, x2, u), lerp(y1, y2, u)]; };
  const each = (T.followed - T.follows) / (behind.length - 1);
  const found = Object.fromEntries(behind.map((id, i) => [id, T.follows + i * each]));
  const arcs = behind.slice(1).map((id, i) => ({ draw: arc(face, side(behind[i]!, id), side(id, behind[i]!), UP), from: found[behind[i]!]! + 0.02, until: found[id]! }));

  const stands = narrow ? STANDS.narrow : STANDS.wide;
  const you = person(all, { at: stands.you, turn: 0.42, color: BLUE, comes: T.shown, asks: T.wonders, until: T.away + 0.04 });
  const stand = put(all, new Group(), stands.agent);
  stand.rotation.y = -0.5;
  const agent = robotOf(stand);
  const over = (id: string, text: string, from: number, [aside, up, nearer]: readonly [number, number, number]) => {
    const [a, b] = PLACES[id]!;
    return { one: sign(all, text, [a + aside, up, -b + nearer], { high: 0.36 }), from, y: up };
  };
  const signs = [over(needs.button, `only if ${needs.key}: ${needs.value}`, found[needs.button]!, [-0.35, 0.95, 2.7]), over(behind.at(-1)!, `${needs.key}: ${needs.value}`, found[behind.at(-1)!]!, [-0.6, 1.1, -1.45])];
  const plays = sheet(all, told, came, found);

  return (t, clock) => {
    all.visible = t > T.shows;
    if (!all.visible) return;
    size(face, ease.back(win(T.shows, T.shows + 0.14, t)) * lerp(1, 0.62, ease.inOut(win(T.away, T.there - 0.1, t))));
    for (const { id, one, color, ink, from } of keys) {
      const up = ease.back(win(from, from + 0.12, t));
      one.visible = up > 0.01;
      if (!one.visible) continue;
      const press = pressed[id]!;
      const gone = win(press - 0.01, press + 0.03, t);
      const open = opens[id] ? win(opens[id]!, opens[id]! + 0.05, t) : 1;
      const green = id in found ? win(found[id]! - 0.01, found[id]! + 0.05, t) : 0;
      const pales = id in found ? 0 : win(T.follows - 0.06, T.follows + 0.06, t);
      one.scale.z = up * lerp(0.4, 1, open) * (1 - 0.55 * pales) * (1 - 0.45 * Math.sin(Math.PI * gone));
      one.position.z = 0.03 + Math.sin(Math.PI * green) * 0.25 + Math.sin(Math.PI * open) * 0.2;
      mixed(color.color, PALE, BLUE, open);
      if (gone) mixed(color.color, BLUE, GOLD, gone);
      if (green) mixed(color.color, GOLD, FOUND, green);
      if (pales) mixed(color.color, GOLD, PALE, pales);
      mixed(ink.color, '#7584b4', '#ffffff', open);
      if (gone) mixed(ink.color, '#ffffff', INK, gone * (1 - green));
      if (pales) mixed(ink.color, INK, '#7584b4', pales);
    }
    for (const { begins, ends, long, play } of walks) play(win(begins, ends, t) * long, t > begins, t > begins - 0.05 ? pop(t, begins - 0.05, ends + 0.03, 0.06) : 0);
    for (const { draw, from, until } of arcs) draw(win(from, until, t) * (1 - win(T.away, T.away + 0.05, t)), clock);
    signs.forEach(({ one, from, y }, i) => {
      size(one, pop(t, from, T.away + 0.02, 0.07));
      if (one.visible) { one.position.y = y + Math.sin(clock * 1.5 + i) * 0.04; one.rotation.set(-0.35, 0, 0); }
    });
    you(t, clock);
    size(stand, pop(t, T.joins - 0.08, T.away + 0.04) * 0.62);
    if (stand.visible) agent({ turn: -0.35, nod: 0.12, doubt: 0, points: win(T.joins, T.joins + 0.08, t) * (1 - win(T.joined, T.joined + 0.1, t)) }, clock);
    plays(t);
  };
}
