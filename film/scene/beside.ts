/**
 * One button from near: how work without a plan gets a record. First the app as it was: somebody clicks, and your function runs. Nothing of that changes.
 * Then three things come beside it, and each is a line of code: a name for the button, your function under that name, and a listener that takes notes.
 * Then both ways in: a person clicks the button, an agent asks for it by its name, and the same function does the work.
 * Blue is what was there, and yellow is what came. The lines and the two presses are those of the code that ran (record/desk/).
 */
import { CatmullRomCurve3, Group, Shape, Vector3, type Mesh, type Object3D } from 'three';
import { BLUE, GOLD, INK, RED, ball, box, cut, drawn, fade, mixed, own, paint, pop, put, rod, sign, size, solid, tube, weld, words, type Act, type V, type Words } from '../ink.ts';
import { ease, lerp, win } from '../math.ts';
import { T, type Told } from '../script.ts';
import { print } from './feet.ts';
import { code, plate } from './plate.ts';
import { D, PLACES } from './screen.ts';

const [SKY, SAND] = ['#cfe0ff', '#ffe29a'] as const;
/** How long a light runs along a cord, and how long your function works when it comes. */
const [RUNS, WORKS] = [0.1, 0.08] as const;

/** A cord from one thing to another. It can grow, and a light can run along it. */
function cord(to: Object3D, points: readonly V[], color: string) {
  const [bits, fine] = [44, 8] as const;
  const shape = tube(points, 0.085, bits, fine);
  const one = solid(to, shape, own(color), [0, 0, 0], { line: 0.032 });
  const line = (one.children[0] as Mesh).geometry;
  const curve = new CatmullRomCurve3(points.map((p) => new Vector3(...p)), false, 'catmullrom', 0.5);
  const light = solid(to, ball(0.2, 14), '#ffffff', [0, 0, 0], { shadow: false });
  return {
    grows(much: number) { const n = Math.floor(bits * much) * fine * 6; one.visible = n > 0; for (const each of [shape, line]) each.setDrawRange(0, n); },
    light(far: number) { light.visible = far > 0 && far < 1; if (light.visible) curve.getPoint(ease.inOut(far), light.position); },
  };
}
/** What your function is here: a machine that hops while it works. */
function machine(to: Object3D, name: string, at: V) {
  const one = put(to, new Group(), at);
  const body = put(one, new Group());
  solid(body, box(3.9, 1.5, 1.1, 0.24), BLUE, [0, 0.78, 0]);
  weld(body);
  words(one, `${name}()`, 0.5, [0, 0.98, 0.57], { mono: true, color: '#ffffff' });
  words(one, 'your function', 0.31, [0, 0.42, 0.57], { color: SKY, weight: 650 });
  const lamp = own(SKY);
  solid(one, ball(0.19, 14), lamp, [1.45, 1.6, 0]);
  return { one, works(much: number) { one.position.y = at[1] + Math.sin(Math.PI * much) * 0.42; one.rotation.z = Math.sin(Math.PI * 2 * much) * 0.045; mixed(lamp.color, SKY, GOLD, Math.sin(Math.PI * Math.min(1, much * 1.15))); } };
}
/** A paper tag with a name on it, as on a suitcase. */
export function tag(to: Object3D, text: string, at: V, high = 0.42): Group {
  const one = put(to, new Group(), at);
  const [w, h] = [text.length * high * 0.602 + 1, high * 2.1];
  const shape = new Shape().moveTo(-w / 2 + 0.36, h / 2).lineTo(w / 2, h / 2).lineTo(w / 2, -h / 2).lineTo(-w / 2 + 0.36, -h / 2).lineTo(-w / 2, -h * 0.18).lineTo(-w / 2, h * 0.18);
  shape.closePath();
  solid(one, cut(shape, 0.1), GOLD);
  solid(one, rod(0.1, 0.12).rotateX(Math.PI / 2), '#ffffff', [-w / 2 + 0.36, 0, 0.02], { line: 0.03 });
  words(one, text, high, [0.24, 0, 0.07], { mono: true });
  return one;
}
/** Where a tag is when all buttons are seen: it leans on the front of its button, so that it hides no name of a button and no button hides it. */
export const leaning = (button: string): { readonly at: V; readonly tilt: number; readonly large: number } => { const [x, y] = PLACES[button]!; return { at: [x, 0.62, D / 2 + 0.29 - y], tilt: -0.63, large: 0.81 }; };
/** A small horn that listens. It hears what happens to its right, and does nothing else. */
function horn(to: Object3D, at: V): Group {
  const one = put(to, new Group(), at);
  const still = put(one, new Group());
  solid(still, rod(0.36, 0.12, { fine: 22 }), GOLD, [0, 0.06, 0]);
  solid(still, rod(0.07, 1), paint(INK), [0, 0.6, 0], { line: 0 });
  const trumpet = put(still, new Group(), [-0.1, 1.2, 0]);
  solid(trumpet, rod(0.14, 1.2, { top: 0.66, fine: 26 }), GOLD);
  solid(trumpet, rod(0.52, 0.02, { fine: 26 }), '#a86b00', [0, 0.6, 0], { line: 0 });
  trumpet.rotation.z = -1.2;
  weld(still);
  return one;
}
/** The arrow of a mouse. Its tip is where it stands. */
function pointer(to: Object3D): Group {
  const one = put(to, new Group());
  const shape = new Shape(([[0, 0], [0, -1], [0.26, -0.77], [0.44, -1.16], [0.62, -1.07], [0.45, -0.7], [0.78, -0.7]] as const).map(([x, y]) => new Vector3(x, y) as never));
  solid(one, cut(shape, 0.12), '#ffffff', [0, 0, 0], { line: 0.05 });
  one.rotation.x = -1.15; // it lies over the button, so that all of it is seen
  return one;
}
/** A number in a ring, the same in the code and at the thing that it makes. */
function badge(to: Object3D, number: number, at: V, large = 1): Group {
  const one = put(to, new Group(), at);
  solid(one, rod(0.3, 0.06, { fine: 24 }).rotateX(Math.PI / 2), '#ffffff', [0, 0, 0], { line: 0.045 });
  words(one, String(number), 0.4, [0, 0, 0.05]);
  one.scale.setScalar(large);
  return one;
}
/** What the agent says: a name, letter by letter as it is in the code. */
function asks(to: Object3D, text: string, at: V): Group {
  const one = put(to, new Group(), at);
  const word = words(one, text, 0.37, [0, 0, 0.08], { mono: true, color: RED });
  solid(one, box(word.wide + 0.4, 0.86, 0.12, 0.3), '#ffffff');
  drawn(one, [{ d: 'M.36 .42L.62 .78L.76 .41', color: INK, wide: 0.06 }]);
  return one;
}

export interface Beside {
  readonly play: Act;
  /** How far the button is pressed down by the click. */
  readonly presses: (t: number) => number;
  /** How far the button is hopping, because somebody asks for it by its name. */
  readonly called: (t: number) => number;
}
export function beside(to: Object3D, { trail: { buttons, beside: { button, runs, was, added }, twoWays } }: Told): Beside {
  const [x, y] = PLACES[button]!;
  const z = -y; // the screen lies on the floor
  const all = put(to, new Group());
  const works = machine(all, runs, [x, 0, z + 5]);

  // the app as it was: its lines stand behind the button, and a cord goes from the button to your function
  const app = plate(all, [x, 0.3, z - 1.55], [9, 2.72]);
  app.title(app.sides[0], 'Your app', SKY);
  const lines = was.map(([what, line], i) => {
    const name = line.includes(`'${buttons[button]!}'`) ? buttons[button]! : runs;
    const [before, after] = line.split(name) as [string, string?];
    const shown = after === undefined ? { before: line, name: '', after: '' } : { before, name, after };
    return [words(app.sides[0], what, 0.29, [-4.15, app.rowAt(i), 0.09], { from: 'left', color: '#6a76a4', weight: 600 }), ...code(app.sides[0], shown, [-2.5, app.rowAt(i), 0.09], 0.35)];
  });
  const calls = cord(all, [[x, 0.7, z + D / 2 - 0.05], [x, 0.98, z + D / 2 + 0.45], [x, 0.5, z + 2.2], [x, 0.3, z + 3.2], [x, 0.6, z + 4], [x, 0.9, z + 4.5]], BLUE);
  const did = sign(all, "note: 'Good customer'", [x + 0.2, 2.5, z + 5.2], { high: 0.34 });

  // what comes beside it
  const more = plate(all, [x, 0.3 + 2.72 + 1.02, z - 1.7], [9, 2.72]);
  more.title(more.sides[0], 'Added beside it', SAND);
  const own_ = [button, runs, 'watchPage'];
  const comes = [T.names, T.binds, T.hears] as const;
  const rows = added.map((line, i) => {
    const [before, after] = line.split(own_[i]!) as [string, string];
    return { number: badge(more.sides[0], i + 1, [-3.95, more.rowAt(i), 0.2], 0.78), parts: code(more.sides[0], { before, name: own_[i]!, after }, [-3.45, more.rowAt(i), 0.09], 0.325) };
  });
  const stood: V = [x + 3.05, 1.12, z + 0.62];
  const label = tag(all, button, stood);
  const leans = leaning(button);
  const loop = solid(all, tube([[x + 1.52, 1.12, z + 0.66], [x + 1.36, 1.3, z + 0.5], [x + 1.18, 0.86, z + 0.3]], 0.035, 12), paint(INK), [0, 0, 0], { line: 0 });
  const binds = cord(all, [[x + 2.5, 0.72, z + 0.66], [x + 2.45, 0.62, z + 1.6], [x + 2.35, 0.5, z + 2.7], [x + 2.2, 0.75, z + 3.9], [x + 1.65, 1.2, z + 4.5]], GOLD);
  const ear = horn(all, [x - 2.9, 0.3, z + 0.75]);
  const numbers = ([[x + 4.55, 1.72, z + 0.7], [x + 3.05, 0.85, z + 2.6], [x - 3.55, 2.25, z + 0.8]] as const).map((at, i) => badge(all, i + 1, at));
  const hears = [0, 1, 2].map((i) => drawn(all, [{ d: 'M-.1 -.42C.14 -.2 .14 .2 -.1 .42', color: '#d99a00', wide: 0.09 }], [x - 1.45 - i * 0.34, 1.35 + i * 0.05, z + 0.7]));
  for (const one of hears) one.rotation.y = Math.PI;

  // the two ways in, and the record that both of them leave
  const record = plate(all, [x, 0.3, z - 1.55], [7.2, 2.2]);
  record.title(record.sides[0], 'The record', SAND);
  const who = { user: { color: BLUE, says: 'you' }, agent: { color: RED, says: 'agent' } } as const;
  const [left] = [-3.6 + 0.55];
  const notes = twoWays.map((by, i) => {
    const at = record.rowAt(i) - i * 0.08;
    return { at, color: who[by].color, parts: [words(record.sides[0], String(i + 1), 0.4, [left, at, 0.1], { color: '#a86b00' }), words(record.sides[0], who[by].says, 0.42, [left + 1.35, at, 0.1], { from: 'left', color: who[by].color }), words(record.sides[0], buttons[button]!, 0.42, [left + 3.05, at, 0.1], { from: 'left' })] };
  });
  const arrow = pointer(all);
  const says = asks(all, button, [x + 2.75, 3.35, z + 7.4]);
  /** When each press is there, when your function does the work, and from where its print goes to the record. */
  const ways = [
    { at: T.taps, ends: T.tapped, cord: calls, from: [x - 2.6, 1.7, z + 0.9] as V },
    { at: T.calls + 0.04, ends: T.called, cord: binds, from: [x + 3.05, 1.5, z + 0.8] as V },
  ];
  const flies = ways.map(({ from }, i) => ({ one: print(all, notes[i]!.color, 0.95), from, to: [x + left + 0.75, 0.3 + 2.2 / 2 + 0.95 + notes[i]!.at, z - 1.4] as V }));

  const click = (t: number, at: number) => win(at - 0.03, at, t) * (1 - win(at + 0.02, at + 0.05, t));
  return {
    presses: (t) => Math.max(click(t, T.clicks), click(t, T.taps)),
    called: (t) => Math.sin(Math.PI * win(T.calls, T.calls + 0.09, t)),
    play(t, clock) {
      all.visible = t > T.nears && t < T.wanders + 0.1;
      if (!all.visible) return;
      const goes = 1 - ease.inOut(win(T.leaves, T.leaves + 0.08, t));

      app.play(ease.back(win(T.nears + 0.02, T.nears + 0.16, t)));
      size(app.stand, 1 - ease.inOut(win(T.both - 0.02, T.both + 0.06, t)));
      lines.forEach((parts, i) => { for (const part of parts) fade(part as Words, win(0, 0.05, t - T.nears - 0.16 - i * 0.05)); });
      size(works.one, pop(t, T.nears + 0.08, T.leaves + 0.1));
      calls.grows(ease.inOut(win(T.nears + 0.16, T.nears + 0.32, t)) * goes);

      const runsAt = [T.clicks, ...ways.map(({ at }) => at)].map((at) => at + 0.02);
      calls.light(Math.max(win(runsAt[0]!, runsAt[0]! + RUNS, t) % 1, win(runsAt[1]!, runsAt[1]! + RUNS, t) % 1));
      binds.light(win(runsAt[2]!, runsAt[2]! + RUNS, t));
      works.works(Math.max(...runsAt.map((at) => win(at + RUNS, at + RUNS + WORKS, t) % 1)));
      size(did, pop(t, T.clicked - 0.05, T.adds, 0.06));
      did.rotation.x = -0.3;

      // three things come, one after the other, each with its line
      more.play(1);
      size(more.stand, pop(t, T.adds, T.both + 0.05, 0.12));
      rows.forEach(({ number, parts }, i) => { const there = win(0, 0.05, t - comes[i]!); size(number, there * 0.78); for (const part of parts) fade(part, there); });
      const swings = Math.sin(clock * 1.6) * 0.03;
      const down = 1 - goes;
      size(label, pop(t, T.names + 0.02, T.wanders + 0.06) * lerp(1, leans.large, down) * (1 + 0.16 * Math.sin(Math.PI * win(T.calls, T.calls + 0.09, t))));
      label.position.set(lerp(stood[0], leans.at[0], down), lerp(stood[1], leans.at[1], down) + Math.sin(Math.PI * down) * 0.6, lerp(stood[2], leans.at[2], down));
      label.rotation.set(lerp(-0.32, leans.tilt, down), 0, swings * goes);
      loop.visible = label.visible && goes > 0.5;
      binds.grows(ease.inOut(win(T.binds + 0.02, T.binds + 0.16, t)) * goes);
      const heard = Math.max(...ways.slice(0, 1).map(({ at }) => win(at + 0.04, at + 0.1, t) % 1), win(T.hears + 0.14, T.hears + 0.22, t) % 1);
      size(ear, pop(t, T.hears + 0.02, T.leaves + 0.08) * (1 + 0.14 * Math.sin(Math.PI * heard)));
      numbers.forEach((one, i) => { size(one, pop(t, comes[i]! + 0.05, T.both + 0.04, 0.07)); one.rotation.set(-0.3, 0, 0); });
      hears.forEach((one, i) => { const [a, b] = [T.taps + 0.01 + i * 0.02, T.taps + 0.12 + i * 0.02]; const [c, d] = [T.hears + 0.08 + i * 0.03, T.hears + 0.24 + i * 0.03]; one.visible = (t > a && t < b) || (t > c && t < d); });

      // both ways in, and a print from each
      record.play(1);
      size(record.stand, pop(t, T.both + 0.06, T.leaves + 0.08, 0.12));
      const aims = [[T.clicks, 0.2], [T.taps, -0.1]] as const;
      const [at, aside] = aims[t < T.both ? 0 : 1];
      size(arrow, pop(t, at - 0.16, at + 0.12, 0.07) * 1.55);
      const comesNear = ease.inOut(win(at - 0.16, at - 0.03, t));
      arrow.position.set(x + aside + (1 - comesNear) * 1.9, lerp(2.2, 1.3, comesNear) - click(t, at) * 0.3, z + 0.1 + (1 - comesNear) * 0.9);
      size(says, pop(t, T.calls - 0.06, T.called + 0.04, 0.06));
      says.rotation.x = -0.2;
      ways.forEach(({ at: when, ends }, i) => {
        const { one, from, to: until } = flies[i]!;
        const u = ease.inOut(win(when + 0.13, ends - 0.02, t));
        size(one, pop(t, when + 0.09, Infinity, 0.05) * (0.7 + 0.5 * Math.sin(Math.PI * u)) * goes);
        one.position.set(lerp(from[0], until[0], u), lerp(from[1], until[1], u) + Math.sin(Math.PI * u) * 1.1, lerp(from[2], until[2], u) + Math.sin(Math.PI * u) * 0.8);
        for (const part of notes[i]!.parts) fade(part, win(ends - 0.03, ends + 0.02, t) * goes);
      });
    },
  };
}
