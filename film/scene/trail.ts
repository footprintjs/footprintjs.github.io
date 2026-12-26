/**
 * The other way to work. First the work itself: nobody drew a plan for it (relay.ts). Then one button from near: the app as it was, and what comes beside it (beside.ts).
 * Then it is told as the flow is: the run with its record, and the way back. A person presses what they like, and an agent uses the same screen.
 * At the end one button opens, and a small plan is in it (inside.ts). The code, the presses and the way back are those of a recorded run.
 */
import { Group, type MeshBasicMaterial, type Object3D } from 'three';
import { BLUE, GOLD, INK, box, fade, flat, mixed, pop, put, sign, size, solid, words, type Act, type V } from '../ink.ts';
import { ease, lerp, win } from '../math.ts';
import { T, type Told } from '../script.ts';
import type { Spot } from '../strokes.ts';
import { beside, leaning, tag } from './beside.ts';
import { UNIT } from './board.ts';
import { chest } from './inside.ts';
import { person, stands, type Stay } from './person.ts';
import { ROW, plate } from './plate.ts';
import { COLOURS, overhead, relay, turns, wishes } from './relay.ts';
import { robotOf } from './robot.ts';
import { D, HIGH, PLACES, UP, W, screen, stroll } from './screen.ts';
import { FOUND, PALE, arc, block } from './steps.ts';

/** Where they go on their way to each button. Nobody planned it, so they turn round and look at other things too. */
const STROLLS: Readonly<Record<string, readonly Spot[]>> = {
  'open-order': [[-4.85, -3], [-4.75, -1.6], [-4.95, -0.3]], 'see-photos': [[-1.6, -0.2], [-0.8, 1.3]], 'write-note': [[3.1, 1.3], [3.6, 0.2], [1.7, -0.5], [0.3, -0.3], [0.1, -1.6]],
  'send-voucher': [[4.95, -2.9], [4.8, -1.3], [4.7, 0.1], [3.6, 0.1]],
};
const WHO = { user: { color: COLOURS.you, says: 'you' }, agent: { color: COLOURS.agent, says: 'agent' } } as const;
/** Where they stand: around the screen, or in front of it when the window is higher than wide. And where they hold up the baton. */
const STANDS = {
  wide: { you: [-5.5, 0, 4.5], agent: [5.95, 0, 3.45], hands: { you: [-4.7, 2.55, 4.4], agent: [4.72, 2, 3.2] } },
  narrow: { you: [-3, 0, 8.3], agent: [3.3, 0, 8.2], hands: { you: [-2.2, 2.55, 8.2], agent: [2.07, 2, 7.95] } },
} as const;
/** How large the agent is, and how high over the floor its words are. */
const [AGENT, SAYS] = [0.62, 4.3] as const;
/** When a button gets its name. The one that is seen from near has it already. */
const named = (i: number) => T.leaves + 0.02 + i * 0.03;

/** The record stands behind the screen, and grows with each press. */
function sheet(to: Object3D, { buttons, presses, behind }: Told['trail'], came: readonly number[], found: Readonly<Record<string, number>>): (t: number) => void {
  const [wide, high] = [9.2, 3.6] as const;
  const { stand, sides: [front], rowAt, title, play } = plate(to, [0, 0.05, -HIGH / 2 - 1.3], [wide, high]);
  title(front, 'The record', '#ffe29a');
  const rows = presses.map(({ button, by, wrote }, i) => {
    const y = rowAt(i) - i * 0.08;
    const lit = solid(front, box(wide - 0.5, ROW * 0.94, 0.02, 0.1), flat('#bdf0d3', { transparent: true }), [0, y, 0.082], { line: 0, shadow: false });
    const [key, value] = Object.entries(wrote).at(-1)!;
    const { color, says } = WHO[by];
    const at = (x: number) => [-wide / 2 + x, y, 0.1] as const;
    return { button, lit, all: [words(front, `${i + 1}`, 0.34, at(0.6), { color: '#a86b00' }), words(front, says, 0.36, at(1), { from: 'left', color }), words(front, buttons[button]!, 0.36, at(2.35), { from: 'left' }), words(front, `${key}: ${value}`, 0.31, at(5.05), { from: 'left', mono: true, color: '#3c4a80', weight: 600 })] };
  });
  return (t) => {
    stand.visible = t > T.leaves && t < T.away + 0.2;
    if (!stand.visible) return;
    play(ease.back(win(T.leaves + 0.06, T.leaves + 0.2, t)) * (1 - ease.inOut(win(T.away, T.away + 0.18, t))));
    rows.forEach(({ button, lit, all }, i) => {
      const there = win(0, 0.04, t - came[i]!);
      const pales = behind.includes(button) ? 0 : win(T.follows, T.follows + 0.08, t);
      for (const word of all) fade(word, there * (1 - 0.72 * pales));
      fade(lit as unknown as { visible: boolean; material: MeshBasicMaterial }, behind.includes(button) ? win(0, 0.05, t - found[button]!) : 0);
    });
  };
}

export function trail(to: Object3D, [x, z]: Spot, told: Told, narrow: boolean): Act {
  const { buttons, presses, behind, needs, inside } = told.trail;
  const all = put(to, new Group(), [x, 0, z]);
  const face = screen(all);
  const { you: yours, agent: its, hands } = narrow ? STANDS.narrow : STANDS.wide;
  const { play: roams, presses: dips } = relay(all, face, hands);
  const near = beside(all, told);
  const opened = chest(face, buttons[inside.button]!, PLACES[inside.button]!, inside);
  const ids = Object.keys(buttons);
  const keys = ids.map((id, i) => ({ id, ...(id === inside.button ? opened : block(face, buttons[id]!, PLACES[id]!, { size: [W, D, UP], unit: UNIT })), from: T.shows + 0.06 + i * 0.03, named: named(i) }));

  // the recorded run: first the person, and later the agent
  const came: number[] = [];
  const walks = ([['user', T.wanders, T.wandered], ['agent', T.joins, T.joined]] as const).map(([who, begins, ends]) => {
    const mine = presses.flatMap(({ button, by }, i) => (by === who ? [{ button, i }] : []));
    const { long, reached, play } = stroll(face, mine.map(({ button }) => ({ by: STROLLS[button]!, button })), WHO[who].color);
    mine.forEach(({ i }, k) => { came[i] = lerp(begins, ends, reached[k]! / long) - 0.01; });
    return { by: who, begins, ends, long, play };
  });
  const pressed = Object.fromEntries(presses.map(({ button }, i) => [button, came[i]!]));
  /** From when on a button can be pressed: at once, or when the record has what it needs. */
  const opens = Object.fromEntries(ids.map((id) => [id, id === needs.button ? pressed[presses.find(({ wrote }) => wrote[needs.key] === needs.value)!.button]! + 0.05 : 0]));

  // the way back: from the side of a button to the side of the next one, so that their names stay free. It goes there twice: on the screen, and then once more from the plan inside
  const side = (from: string, to_: string): Spot => { const [[x1, y1], [x2, y2]] = [PLACES[from]!, PLACES[to_]!]; const u = (W / 2 - 0.16) / Math.abs(x2 - x1); return [lerp(x1, x2, u), lerp(y1, y2, u)]; };
  const chain = (from: number, until: number) => Object.fromEntries(behind.map((id, i) => [id, lerp(from, until, i / (behind.length - 1))]));
  const [found, again] = [chain(T.follows, T.followed), chain(opened.leaves, T.backed)];
  const arcs = behind.slice(1).map((id, i) => ({ draw: arc(face, side(behind[i]!, id), side(id, behind[i]!), UP), from: behind[i]!, to: id }));

  // both stand around the screen, and go near to the button that is seen from near
  const [nx, ny] = PLACES[told.trail.beside.button]!;
  const stays = (at: V, turn: number, aside: number): readonly Stay[] => [{ at, turn, comes: T.shown, until: T.clears + 0.04 }, { at: [nx + aside, 0, 7.4 - ny], turn, comes: T.both, until: T.leaves + 0.06 }, { at, turn, comes: T.leaves + 0.12, until: T.away + 0.04 }];
  const you = person(all, { stays: stays(yours, 0.42, -3.5), aside: narrow ? 0.85 : 0.25, color: WHO.user.color, says: [...wishes('you', buttons), { text: 'Click', color: COLOURS.you, from: T.taps - 0.14, until: T.tapped }, { text: 'Why?', from: T.wonders, until: T.opens }] });
  const stand = put(all, new Group());
  const agent = robotOf(stand);
  const agents = stays(its, -0.5, 3.35);
  const wants = overhead(all, [its[0] - 0.1, SAYS, its[2]], wishes('agent', buttons), -0.6);
  const over = (id: string, text: string, from: number, [aside, up, nearer]: readonly [number, number, number]) => {
    const [a, b] = PLACES[id]!;
    return { one: sign(all, text, [a + aside, up, -b + nearer], { high: 0.36 }), from, y: up };
  };
  // when the eye goes back, each of the others shows for a moment that it has a name too
  const tags = ids.flatMap((id, i) => { const { at, tilt, large } = leaning(id); return id === told.trail.beside.button ? [] : [{ one: tag(all, id, at), tilt, large, from: named(i) }]; });
  const signs = [over(needs.button, `only if ${needs.key}: ${needs.value}`, found[needs.button]!, [-0.35, 0.95, 2.7]), over(behind.at(-1)!, `${needs.key}: ${needs.value}`, found[behind.at(-1)!]!, [-0.6, 1.1, -1.45])];
  const plays = sheet(all, told.trail, came, found);

  return (t, clock) => {
    all.visible = t > T.shows;
    if (!all.visible) return;
    size(face, ease.back(win(T.shows, T.shows + 0.14, t)) * lerp(1, 0.62, ease.inOut(win(T.away, T.there - 0.1, t))));
    const looksIn = win(T.opens, T.opens + 0.06, t);
    /** One button is seen from near. The others lie flat and pale for so long. */
    const alone = ease.inOut(win(T.nears - 0.04, T.nears + 0.08, t)) * (1 - ease.inOut(win(T.leaves, T.leaves + 0.1, t)));
    for (const { id, one, color, ink, from, named: says } of keys) {
      const up = ease.back(win(from, from + 0.12, t));
      one.visible = up > 0.01;
      if (!one.visible) continue;
      const press = pressed[id]!;
      const gone = win(press - 0.01, press + 0.03, t);
      // it stands there from the beginning. When the code has named it, the rule counts too
      const open = opens[id] ? 1 - win(says + 0.05, says + 0.12, t) * (1 - win(opens[id]!, opens[id]! + 0.05, t)) : 1;
      const green = id in found ? Math.max(win(found[id]! - 0.01, found[id]! + 0.05, t) * (1 - looksIn), win(again[id]! - 0.01, again[id]! + 0.03, t)) : 0;
      const pales = id in found ? 0 : win(T.follows - 0.06, T.follows + 0.06, t);
      const [mine, rests] = id === told.trail.beside.button ? [true, 0] : [false, alone];
      one.scale.z = up * lerp(0.4, 1, open) * (1 - 0.55 * pales) * (1 - 0.8 * rests) * (1 - 0.45 * Math.max(dips(id, t), Math.sin(Math.PI * gone), mine ? near.presses(t) : 0));
      one.position.z = 0.03 + (Math.sin(Math.PI * green) + Math.sin(Math.PI * open) * 0.8 + (mine ? near.called(t) * 1.2 : Math.sin(Math.PI * win(says, says + 0.1, t)) * 1.2)) * 0.25;
      mixed(color.color, PALE, BLUE, open * (1 - rests));
      if (gone) mixed(color.color, BLUE, GOLD, gone);
      if (green) mixed(color.color, GOLD, FOUND, green);
      if (pales) mixed(color.color, GOLD, PALE, pales);
      mixed(ink.color, '#7584b4', '#ffffff', open * (1 - rests));
      if (gone) mixed(ink.color, '#ffffff', INK, gone * (1 - green));
      if (pales) mixed(ink.color, INK, '#7584b4', pales);
    }
    roams(t, clock);
    near.play(t, clock);
    for (const { one, tilt, large, from } of tags) { size(one, pop(t, from, T.wanders + 0.06, 0.07) * large); one.rotation.x = tilt; }
    // near the open button only the prints of the agent stay, who pressed it
    const inside_ = looksIn * (1 - win(opened.leaves, T.backed, t));
    for (const { by, begins, ends, long, play } of walks) play(win(begins, ends, t) * long, t > begins ? 1 - (by === 'user' ? inside_ : 0) : 0, t > begins - 0.05 ? pop(t, begins - 0.05, ends + 0.03, 0.06) : 0);
    for (const { draw, from, to: until } of arcs) draw(Math.max(win(found[from]! + 0.02, found[until]!, t) * (1 - looksIn), win(again[from]! + 0.01, again[until]!, t)) * (1 - win(T.away, T.away + 0.05, t)), clock);
    signs.forEach(({ one, from, y }, i) => {
      size(one, pop(t, from, T.opens + 0.04, 0.07));
      if (one.visible) { one.position.y = y + Math.sin(clock * 1.5 + i) * 0.04; one.rotation.set(-0.35, 0, 0); }
    });
    opened.play(t, clock);
    you(t, clock);
    stands(stand, agents, t, AGENT);
    const points = (from: number, until: number) => win(from, from + 0.06, t) * (1 - win(until, until + 0.08, t));
    if (stand.visible) agent({ turn: -0.35, nod: 0.12, doubt: 0, points: Math.max(points(T.calls - 0.04, T.called), points(T.joins, T.joined), points(T.opens - 0.08, T.opens + 0.1)), holds: turns('agent', t) }, clock);
    wants(t);
    plays(t);
  };
}
