/**
 * What is built from what, as a sun with its planets. The idea is the sun. On the inner way are the two parts that every library around
 * them needs, and on the outer way is what is built from these two. A moon needs its planet too: the small shop stands on the plan of Blueprint.
 * The needs come from the packages themselves (../record/needs.json). If a package needs something else one day, there is no page.
 */
import { readFileSync } from 'node:fs';
import { closed, head, line } from './kit/hand.ts';
import { drawing } from './kit/iso.ts';
import { Track } from './kit/track.ts';
import { PLANETS, type Planet } from './planets.ts';
import type { Tile } from './tiles/tile.ts';
import { WORLDS } from './worlds.ts';

export const SYSTEM = [400, 432] as const;
const [CX, CY] = [200, 220];
/** How wide and how high the two ways are. */
const WAYS = { inner: [97, 74], outer: [160, 158] } as const;
interface Body { readonly name: string; readonly also?: string; readonly planet: Planet; readonly way: keyof typeof WAYS; readonly at: number; /** Its packages. */ readonly of: readonly string[] }
export const BODIES: readonly Body[] = [
  { name: 'footprintjs', planet: PLANETS.footprintjs, way: 'inner', at: 178, of: ['footprintjs'] },
  { name: 'foottrace', planet: PLANETS.foottrace, way: 'inner', at: 2, of: ['foottrace'] },
  { name: 'AgentFootprint', planet: PLANETS.agentfootprint, way: 'outer', at: 270, of: ['agentfootprint'] },
  { name: 'HACI Footprint', planet: PLANETS.hcifootprint, way: 'outer', at: 319, of: ['hcifootprint'] },
  { name: 'VizFootprint', planet: PLANETS.vizfootprint, way: 'outer', at: 47, of: ['vizfootprint'] },
  { name: 'StoryReel', also: 'and StoryDeck', planet: PLANETS.stories, way: 'outer', at: 130, of: ['footprint-storyreel', 'footprint-storydeck'] },
  { name: 'Blueprint', also: 'with Smallbusiness', planet: PLANETS.blueprint, way: 'outer', at: 218, of: ['footprint-blueprint', 'smallbusiness-footprint'] },
];

/** Small helper packages that are not drawn. The line below the picture names them. */
export const SMALL = ['contextfootprint', 'footprint-story'];

interface Needs { readonly asked: string; readonly packages: Readonly<Record<string, { readonly version: string; readonly needs: readonly string[] }>> }
const kept = JSON.parse(readFileSync(new URL('../record/needs.json', import.meta.url), 'utf8')) as Needs;
/** Stops the build if the ways do not say what the packages need. */
export function holds({ packages }: Needs = kept): void {
  const inner = BODIES.filter(({ way }) => way === 'inner').flatMap(({ of }) => of);
  const outer = BODIES.filter(({ way }) => way === 'outer');
  const needs = (name: string) => packages[name]?.needs ?? [];
  for (const { of } of outer) for (const name of of) for (const part of inner) if (!needs(name).includes(part)) throw new Error(`${name} does not need ${part}, so it is not on the outer way.`);
  if (needs('foottrace').length || needs('footprintjs').join() !== 'foottrace') throw new Error('The two parts in the middle need something else now.');
  if (!needs('smallbusiness-footprint').includes('footprint-blueprint')) throw new Error('Smallbusiness does not stand on Blueprint any more.');
  for (const { of } of outer) for (const name of of) { const more = needs(name).filter((each) => !inner.includes(each) && !of.includes(each) && !SMALL.includes(each)); if (more.length) throw new Error(`${name} needs ${more.join()} too, and the picture does not say so.`); }
}
export const ASKED = kept.asked;

const rad = (angle: number) => (angle * Math.PI) / 180;
const spot = (way: keyof typeof WAYS, angle: number) => ({ x: CX + WAYS[way][0] * Math.cos(rad(angle)), y: CY + WAYS[way][1] * Math.sin(rad(angle)) });
/** A way around, or a part of it, drawn with the marker: twice, and the two lines are not quite the same. */
const around = (way: keyof typeof WAYS, from: number, to: number) => [0, 1].map((k) => {
  const steps = 40;
  const [rx, ry] = [WAYS[way][0] - 1.6 * k, WAYS[way][1] + 1.6 * k];
  return `<path class="orbit whole" d="${Array.from({ length: steps + 1 }, (_, i) => { const a = rad(from + ((to - from) * i) / steps); return `${i ? 'L' : 'M'}${(CX + rx * Math.cos(a) + k).toFixed(1)} ${(CY + ry * Math.sin(a) - k).toFixed(1)}`; }).join('')}"/>`;
}).join('');
const SOLE = '<path d="M-3 7C-5 2 -4 -3 -1 -7C3 -8 5 -4 4 0C3 3 4 7 1 9C-1 9 -2 9 -3 7Z"/>';
/** Where nobody drew a plan, the way is made of prints. */
const prints = (from: number, to: number, every: number) => Array.from({ length: Math.floor((to - from) / every) + 1 }, (_, i) => {
  const a = from + i * every;
  const { x, y } = spot('outer', a);
  const turn = (Math.atan2(WAYS.outer[1] * Math.cos(rad(a)), -WAYS.outer[0] * Math.sin(rad(a))) * 180) / Math.PI + 90;
  return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${turn.toFixed(0)}) translate(${i % 2 ? 3.4 : -3.4} 0) scale(${i % 2 ? -0.62 : 0.62} .62)">${SOLE}</g>`;
}).join('');

/** The idea in the middle: a board with a small flow, and the prints of its run. */
function idea(): string {
  const [w, h] = [31, 21];
  const step = ([x, y]: readonly [number, number], lit: boolean) => `<rect class="step${lit ? ' lit' : ''}" x="${x - 7}" y="${y - 4.5}" width="14" height="9" rx="1.6"/>`;
  const [a, b, c, d] = [[-19, -9], [0, -9], [0, 9], [19, 9]] as const;
  const way = (from: readonly [number, number], to: readonly [number, number]) => `<path class="ink thin" d="${line([from, to], 3, 0.4)}${head([...from], [...to], 3.4)}"/>`;
  return `<path class="face" d="${line(closed([[-w, -h], [w, -h], [w, h], [-w, h]], 5), 6, 0.8)}Z"/>${way([-11.500, -9], [-8, -9])}${way([0, -3.500], [0, 3])}${way([7.500, 9], [11, 9])}${step(a, true)}${step(b, true)}${step(c, true)}${step(d, false)}`;
}

export function system(): Tile {
  holds();
  const seconds = 12;
  const swing = 5;
  const picture = drawing(WORLDS.run, SYSTEM, seconds, (follow) => {
    const still = `<g transform="translate(${CX} ${CY})"><circle class="light" r="92"/><circle class="sun" r="46"/>${idea()}<g class="middle" transform="translate(0 37)"><rect x="-32" y="-10" width="64" height="20" rx="10"/><text y="4.500">The idea</text></g></g>`
      + around('inner', 0, 360) + around('outer', 104, 292) + `<g class="walks">${prints(-60, 76, 5.700)}</g>`;
    const all = BODIES.map(({ name, also, planet, way, at }, i) => {
      const track = new Track(spot(way, at));
      // it goes a little on its way, the inner ones down and away from the names above them, and comes back, so the picture never jumps
      const [half, parts] = [seconds / 2, 6];
      const on = (u: number) => spot(way, at + ({ footprintjs: -1.6, foottrace: 1.6 }[name] ?? 1) * swing * u);
      const wave = (u: number) => (1 - Math.cos(Math.PI * u)) / 2;
      for (let k = 1; k <= parts; k += 1) track.to(((k - 1) * half) / parts, half / parts, on(wave(k / parts)), 'even');
      for (let k = 1; k <= parts; k += 1) track.to(half + ((k - 1) * half) / parts, half / parts - (k === parts ? 0.01 : 0), on(1 - wave(k / parts)), 'even');
      return { y: spot(way, at).y, body: `<g ${follow(track)}>${planet(follow, i * 0.4, seconds)}</g>`, words: `<g class="island" ${follow(track)}><text y="39">${name}</text>${also ? `<text class="also" y="52">${also}</text>` : ''}</g>` };
    }).sort((a, b) => a.y - b.y);
    // the names come last, so nothing can stand in front of them
    return still + all.map(({ body }) => body).join('') + all.map(({ words }) => words).join('');
  });
  return { picture, still: 0 };
}
