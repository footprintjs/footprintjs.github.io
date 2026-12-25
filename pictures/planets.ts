/**
 * What stands on each island, so that a visitor knows a library before they read its name: a small flow in JavaScript,
 * a written record, a robot, a web app with two pointers, a chart, a film, and a house from a plan with a small shop as its moon. Each does its own work while it goes
 * around. A planet is drawn with the middle of its island as [0, 0].
 */
import { Block, seen, type At, type Moves, type World } from './kit/iso.ts';
import { helper } from './kit/person.ts';
import { Track, type Look } from './kit/track.ts';
import { WORLDS } from './worlds.ts';

export type Planet = (follow: Moves, from: number, to: number) => string;

const PLATE = 6;
const put = (at: At, inner: string) => { const [x, y] = seen(at); return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})">${inner}</g>`; };
const still: Moves = () => '';
/** A block on the island, in its own colours. */
const block = (at: At, w: number, d: number, h: number, world: World, inner = '') => put(at, new Block([0, 0], '', { w, d, h, world }).draw(still) + inner);
const paint = (world: World, top: string, left: string, right: string, edge = top): World => ({ ...world, top, left, right, edge });
/** The island itself. */
const plate = (world: World) => block([0, 0], 50, 50, PLATE, world);

/** A drawing on the side of a block that looks to the lower left. Its [0, 0] is the lower left corner of that side, and up is minus. */
const onSide = ([x, y, z = 0]: At, w: number, d: number, inner: string) => put([x - w / 2, y + d / 2, z], `<g transform="matrix(.866 .5 0 1 0 0)">${inner}</g>`);

/** The same looks again and again from `from` until `to`. The last round ends in time. */
function again(track: Track, from: number, to: number, every: number, looks: readonly (readonly [at: number, long: number, look: Look])[]): Track {
  for (let t = from; t + every <= to + 1e-6; t += every) for (const [at, long, look] of looks) track.to(t + at, long, look);
  return track;
}

/** A flow of three steps: the first one is JavaScript, and it goes one of two ways. */
const footprintjs: Planet = (follow, from, to) => {
  const { footprintjs: world } = WORLDS;
  const step = paint(world, '#fff4ea', '#c98d6a', '#e4b290', '#fff');
  const ways = ([[-10, -10], [13, -10]] as const);
  const line = (a: readonly [number, number], b: readonly [number, number], lit = '') => { const [[x1, y1], [x2, y2]] = [seen([...a, PLATE]), seen([...b, PLATE])]; return `<path class="wire" d="M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}"${lit}/>`; };
  const runs = new Track({ o: 0 });
  again(runs, from, to, 2.4, [[0.5, 0.2, { o: 1 }], [1.9, 0.3, { o: 0 }]]);
  return plate(world) + line(ways[0], ways[1]) + line(ways[0], [-10, 14])
    + block([-10, -10, PLATE], 25, 25, 15, paint(world, '#ffd83a', '#a87f00', '#d3a500', '#fff0a8'), `<g transform="translate(0 -15) matrix(.866 .5 -.866 .5 0 0)"><text class="js" y="4.6">JS</text></g>`)
    + block([14, -10, PLATE], 15, 15, 8, step)
    + `<g ${follow(runs)}>${block([14, -10, PLATE], 15, 15, 8, paint(world, '#35e09a', '#0c8a57', '#17a96d', '#d2ffe9'))}</g>`
    + block([-10, 14, PLATE], 15, 15, 8, step);
};

/** A sheet that is written line by line. */
const foottrace: Planet = (follow, from, to) => {
  const { foottrace: world } = WORLDS;
  const [w, d, h] = [36, 5, 42];
  const rows = [0, 1, 2, 3, 4].map((i) => {
    const track = new Track({ sx: 0 }).to(from + 0.3 + i * 0.45, 0.4, { sx: 1 });
    return `<g transform="translate(5 ${-35 + i * 7})"><rect width="4" height="4" rx="1" fill="${i === 3 ? '#0fa56b' : '#4b6ebd'}"/><g ${follow(track)}><rect x="7" width="${[18, 14, 19, 12, 16][i]}" height="4" rx="2" fill="${i === 3 ? '#0fa56b' : '#8a9cc9'}"/></g></g>`;
  }).join('');
  void to;
  return plate(world) + block([0, 0, PLATE], w, d, h, paint(world, '#ffffff', '#fffaf0', '#cfd8ee', '#fff')) + onSide([0, 0, PLATE], w, d, rows);
};

/** The robot. It floats, and it winks. */
const agentfootprint: Planet = (follow, from, to) => {
  const { agentfootprint: world } = WORLDS;
  const floats = again(new Track(), from, to, 2, [[0, 1, { y: -4 }], [1, 1, { y: 0 }]]);
  const shade = again(new Track(), from, to, 2, [[0, 1, { s: 0.85 }], [1, 1, { s: 1 }]]);
  const lid = again(new Track({ o: 0 }), from, to, 2.6, [[1.1, 0.06, { o: 1 }], [1.24, 0.06, { o: 0 }]]);
  return plate(world) + `<g transform="translate(0 ${-PLATE})"><ellipse rx="14" ry="7" fill="#000" fill-opacity=".32" ${follow(shade)}/></g>`
    + `<g transform="translate(0 -23) scale(1.22)"><g ${follow(floats)}>${helper()}<g ${follow(lid)}><rect x="-8" y="-6" width="16" height="8" fill="#10193f"/><path d="M-7 -2H-3M3 -2H7" stroke="#6fc3ff" stroke-width="1.6" stroke-linecap="round"/></g></g></g>`;
};

const pointer = (fill: string) => `<path d="M0 0L3.2 15L6.8 10.400L12.500 10Z" fill="${fill}" stroke="#04282c" stroke-width="1.3" stroke-linejoin="round"/>`;
/** The window of a web app. A person and an agent both have a pointer in it. */
const hcifootprint: Planet = (follow, from, to) => {
  const { hcifootprint: world } = WORLDS;
  const [w, d, h] = [50, 6, 40];
  const every = 3;
  const press = (at: number) => again(new Track({ o: 0 }), from, to, every, [[at, 0.12, { o: 1 }], [at + 0.7, 0.25, { o: 0 }]]);
  const button = (x: number, y: number, lit: string, at: number) => `<rect x="${x}" y="${y}" width="18" height="9" rx="2.5" fill="#9fd4d1"/><rect x="${x}" y="${y}" width="18" height="9" rx="2.500" fill="${lit}" ${follow(press(at))}/>`;
  const inside = `<path d="M0 -40H50V-31H0Z" fill="#0e6567"/><circle cx="5" cy="-35.500" r="1.700" fill="#ff8f6b"/><circle cx="10.500" cy="-35.500" r="1.700" fill="#ffc83a"/><circle cx="16" cy="-35.500" r="1.700" fill="#6fe0a8"/><rect x="22" y="-37.500" width="24" height="4" rx="2" fill="#fff" fill-opacity=".45"/>`
    + `<rect x="5" y="-27" width="27" height="4" rx="2" fill="#5aa6a4"/>${button(5, -18, '#ffc83a', 0.9)}${button(27, -18, '#2fc6da', 2)}`;
  // each pointer comes to its button, and goes back a little
  const own = (x: number, y: number, away: Look, at: number) => again(new Track({ x: x + away.x!, y: y + away.y! }), from, to, every, [[at - 0.6, 0.6, { x, y }], [at + 0.8, 0.5, { x: x + away.x!, y: y + away.y! }]]);
  return plate(world) + block([0, 0, PLATE], w, d, h, paint(world, '#d9f2f0', '#f5fdfc', '#0b5557', '#fff')) + onSide([0, 0, PLATE], w, d, inside)
    + `<g ${follow(own(-13, -22, { x: -10, y: 13 }, 0.9))}>${pointer('#ffc83a')}</g><g ${follow(own(9, -9, { x: 13, y: 10 }, 2))}>${pointer('#8df0ff')}</g>`;
};

/** Bars that go up and down, and a line above them. */
const vizfootprint: Planet = (follow, from, to) => {
  const { vizfootprint: world } = WORLDS;
  const bars = ([[13, '#ffc83a', '#94690a', '#c99218', '#fff0b8'], [24, '#5fd8e8', '#1b7382', '#2f9fb0', '#d6faff'], [19, '#ff8fb8', '#93325a', '#c5527f', '#ffdcea'], [35, '#8df0ba', '#23804f', '#3fae74', '#e0ffee']] as const).map(([h, ...paints], i) => {
    const grows = again(new Track({ sy: 0.25 }).to(from + i * 0.12, 0.7, { sy: 1 }, 'back'), from + 1.4 + i * 0.15, to, 2.6, [[0, 0.6, { sy: [1.35, 0.72, 1.25, 0.82][i]! }], [1.3, 0.6, { sy: 1 }]]);
    return put([-17.500 + i * 11.700, 0, PLATE], `<g ${follow(grows)}>${new Block([0, 0], '', { w: 9.500, d: 17, h, world: paint(world, ...(paints as unknown as [string, string, string, string])) }).draw(still)}</g>`);
  }).join('');
  return plate(world) + bars;
};

/** A film: its clapper goes shut, and it plays. */
const stories: Planet = (follow, from, to) => {
  const { stories: world } = WORLDS;
  const [w, d, h] = [46, 6, 27];
  const every = 3.2;
  const claps = again(new Track({ r: -24 }), from, to, every, [[0.3, 0.16, { r: 0 }], [2.7, 0.4, { r: -24 }]]);
  const plays = again(new Track({ sx: 0 }), from, to, every, [[0.5, 2.1, { sx: 1 }], [2.65, 0.05, { sx: 0 }]]);
  const stripes = (y: number) => `<rect y="${y}" width="46" height="8" rx="1.500" fill="#fffaf0"/><path d="M6 ${y}h7l-5 8h-7ZM20 ${y}h7l-5 8h-7ZM34 ${y}h7l-5 8h-7Z" fill="#2b0a1c"/>`;
  return plate(world) + block([0, 0, PLATE], w, d, h, paint(world, '#7a2550', '#3a1028', '#5b1b3d', '#ffb3d6'))
    + onSide([0, 0, PLATE], w, d, `<path d="M18 -20L31 -12.500L18 -5Z" fill="#ffc83a" stroke="#ffc83a" stroke-width="2.500" stroke-linejoin="round"/><g transform="translate(4 -3)"><rect width="38" height="1.800" rx=".9" fill="#fff" fill-opacity=".25"/><rect width="38" height="1.800" rx=".9" fill="#ffc83a" ${follow(plays)}/></g><g transform="translate(0 -27)"><g ${follow(claps)}>${stripes(-8)}</g></g>`);
};

/** A house from a plan, floor by floor, and the shop that is built with it: its moon. */
const blueprint: Planet = (follow, from, to) => {
  const { blueprint: world, smallbusiness } = WORLDS;
  // each round begins with an empty plan and ends with the whole house, so that it stands after the last one
  const every = 3;
  const floors = ([['#fff4ea', '#d3c0a8', '#efe0cb'], ['#7fe3f0', '#2a93a5', '#49bccd'], ['#ffd25e', '#c28d10', '#eeb52c']] as const).map(([top, left, right], i) => {
    const lands = again(new Track({ o: 1 }), from, to, every, i ? [[0, 0.2, { o: 0, y: -14 }], [0.2 + i * 0.4, 0.35, { o: 1, y: 0 }]] : []);
    const floor = block([-3, -3, PLATE + i * 10], 26, 26, 10, paint(world, top, left, right));
    return i ? `<g ${follow(lands)}>${floor}</g>` : floor;
  }).join('');
  const lines = put([0, 0, PLATE], '<g transform="matrix(.866 .5 -.866 .5 0 0)" fill="none" stroke="#fff"><rect x="-21" y="-21" width="42" height="42" rx="3" stroke-opacity=".8" stroke-width="1.2"/><path d="M-21 -7H21M-21 7H21M-7 -21V21M7 -21V21" stroke-opacity=".3" stroke-width=".8"/></g>');
  const shop = new Block([0, 0], '', { w: 17, d: 14, h: 4, world: smallbusiness }).draw(still)
    + block([0, 0, 4], 13, 10, 9, paint(smallbusiness, '#fff8ea', '#d9c6a5', '#f3e5c8'))
    + onSide([0, 0, 4], 13, 10, '<path d="M0 -9H13V-5.500H0Z" fill="#e2574c"/><path d="M3.300 -9H6.500V-5.500H3.300ZM9.800 -9H13V-5.500H9.800Z" fill="#fff"/>');
  // the moon stays in front of the island, so it is never hidden
  const swings = again(new Track({ x: 40, y: 2 }), from, to, 4, [[0, 2, { x: 30, y: 13 }], [2, 2, { x: 40, y: 2 }]]);
  return plate(world) + lines + floors + `<g ${follow(swings)}>${shop}</g>`;
};

export const PLANETS = { footprintjs, foottrace, agentfootprint, hcifootprint, vizfootprint, stories, blueprint } as const satisfies Record<string, Planet>;
