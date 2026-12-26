/**
 * The end of the drawn story: both patterns, and the libraries of each, as at the end of the story in 3D (../film/isles.ts has their names).
 * On the one side is the flow that just ran, on the other a screen that nobody drew a plan for. foottrace stands between them, and it is the
 * largest: prints go to it from footprintjs and from HACI Footprint, because it opens the records of both.
 */
import { ISLES, MIDDLES, type Way } from '../film/isles.ts';
import { closed, line, type Spot } from './kit/hand.ts';
import type { Moves } from './kit/iso.ts';
import { Track } from './kit/track.ts';
import { FOOT, stepsOn } from './pen.ts';
import { PLANETS, type Planet } from './planets.ts';

/** Where the two patterns are, in a picture that is 400 wide and 372 high. */
export const MIDDLE: Readonly<Record<Way, Spot>> = { flow: [101, 178], trail: [327, 178] };
const STANDS: Readonly<Record<string, readonly [at: Spot, planet: Planet]>> = {
  footprintjs: [[164, 62], PLANETS.footprintjs],
  agentfootprint: [[62, 68], PLANETS.agentfootprint],
  blueprint: [[172, 302], PLANETS.blueprint],
  storyreel: [[60, 298], PLANETS.stories],
  foottrace: [[219, 148], PLANETS.foottrace],
  hcifootprint: [[327, 68], PLANETS.hcifootprint],
  vizfootprint: [[327, 298], PLANETS.vizfootprint],
};
/** When it comes, in seconds after the flow began to go away: the name of each pattern, and the first of its libraries. */
const COMES = { flow: 1.2, trail: 2.5 } as const;
const READS = 4;

/** A small app: four buttons, and prints that go from one to another. */
const [WIDE, HIGH] = [38, 27];
const BUTTONS: readonly Spot[] = [[-20, -5], [19, -7], [-17, 16], [18, 14]];
const WANDERS = 'M-33 22C-35 10 -34 2 -26 4C-10 9 -6 -14 6 -12C20 -8 2 4 12 5C32 4 36 12 32 22C22 28 8 26 -2 16';
/** How far from the middle of a pattern its roads begin. */
const BESIDE: Readonly<Record<Way, Spot>> = { flow: [54, 47], trail: [44, 31] };

/** What lies below the flow and what stands above it, while the picture goes from the flow to the family. All of it goes at `ends`. */
export function family(follow: Moves, away: number, ends: number): { readonly below: string; readonly above: string } {
  const gone = { o: 0 };
  const lights = (Object.keys(MIDDLES) as Way[]).map((way) => {
    const [x, y] = MIDDLE[way];
    return `<g transform="translate(${x} ${y})"><circle class="light" r="82" ${follow(new Track({ o: 0, s: 0.4 }).to(away + COMES[way] - 0.8, 1.1, { o: 1, s: 1 }).to(ends, 0.35, gone))}/></g>`;
  }).join('');

  const born = (id: string, way?: Way) => (way ? away + COMES[way] + 0.1 + ISLES.filter(({ of }) => of === way).findIndex((isle) => isle.id === id) * 0.2 : away + READS);
  // each road is drawn twice with the marker, and the two lines are not quite the same. It begins beside its pattern, and a library stands on its end
  const roads = ISLES.flatMap(({ id, of }) => (of ? [0, 1] : []).map((k) => {
    if (!of) return '';
    const [[x, y], [bx, by]] = [MIDDLE[of], STANDS[id]![0]];
    const out = 1 / Math.hypot((bx - x) / BESIDE[of][0], (by - y) / BESIDE[of][1]);
    const [ax, ay] = [x + (bx - x) * out, y + (by - y) * out];
    const at = born(id, of);
    return `<path class="orbit" pathLength="1" d="${line([[ax + k, ay - k], [bx - k, by + k]], ax + by + k, 4)}" ${follow(new Track({ o: 0, line: 0 }).to(at, 0.05, { o: 1 }).to(at, 0.7, { line: 1 }).to(ends, 0.35, gone))}/>`;
  })).join('');
  const feet = (way: string, gap: number, large: number, from: number, each: number) => stepsOn(way, gap).map(({ at: [x, y], turn, left }, i) => `<g ${follow(new Track({ o: 0 }).to(from + i * each, 0.12, { o: 1 }).to(ends, 0.35, gone))}><g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${turn}) scale(${left ? -large : large} ${large})">${FOOT}</g></g>`).join('');
  const reads = ISLES.flatMap(({ id, reads: all = [] }) => all.map((whose) => feet(line([STANDS[whose]![0], STANDS[id]![0]], 3, 4), 13, 0.62, away + READS, 0.07))).join('');

  // the screen that nobody drew a plan for
  const [x, y] = MIDDLE.trail;
  const opens = away + COMES.trail - 0.3;
  const button = ([a, b]: Spot) => `<rect class="step" x="${a - 11}" y="${b - 6}" width="22" height="12" rx="2.4"/>`;
  const app = `<g transform="translate(${x} ${y})"><g ${follow(new Track({ o: 0, s: 0.6 }).to(opens, 0.45, { o: 1, s: 1 }, 'back').to(ends, 0.35, gone))}><path class="face" d="${line(closed([[-WIDE, -HIGH], [WIDE, -HIGH], [WIDE, HIGH], [-WIDE, HIGH]], 5), 6, 0.8)}Z"/><path class="ink thin" d="${line([[-WIDE, -17], [WIDE, -17]], 4, 0.6)}"/>${BUTTONS.map(button).join('')}<g transform="scale(.5)" class="walks">${feet(WANDERS.replace(/-?[\d.]+/g, (n) => String(Number(n) * 2)), 15, 0.9, opens + 0.35, 0.09)}</g></g></g>`;

  const pills = Object.values(MIDDLES).map(({ id, lines }) => {
    const [a, b] = MIDDLE[id];
    const [half, high] = [Math.max(...lines.map((one) => one.length)) * 3.35 + 9, 11 + (lines.length - 1) * 7.5];
    return `<g transform="translate(${a} ${b + 56})"><g class="middle" ${follow(new Track({ o: 0, y: -6 }).to(away + COMES[id], 0.5, { o: 1, y: 0 }).to(ends, 0.35, gone))}><rect x="${-half}" y="${-high}" width="${2 * half}" height="${2 * high}" rx="11"/>${lines.map((one, i) => `<text y="${4.5 + (i - (lines.length - 1) / 2) * 15}">${one}</text>`).join('')}</g></g>`;
  }).join('');

  // the libraries come out of their pattern, and foottrace grows where the prints lead
  const isles = ISLES.map(({ id, name, also = [], of, large = 1 }) => {
    const [[a, b], planet] = STANDS[id]!;
    const [from, at] = [of ? MIDDLE[of] : [a, b], born(id, of)];
    const track = new Track({ o: 0, x: from[0]!, y: from[1]!, s: 0.2 }).to(at, 0.15, { o: 1 }).to(at, 0.9, { x: a, y: b, s: 1 }, 'out').to(ends, 0.35, gone);
    const drawn = planet(follow, at + 0.9, ends);
    const under = large > 1 ? 46 : 39;
    return { y: b, svg: `<g class="island" ${follow(track)}>${large > 1 ? `<g transform="scale(1.28)">${drawn}</g>` : drawn}<text y="${under}">${name}</text>${also.map((line, i) => `<text class="also" y="${under + 12.5 + i * 11}">${line}</text>`).join('')}</g>` };
  }).sort((one, two) => one.y - two.y).map(({ svg }) => svg).join('');
  return { below: `${lights}${roads}<g class="walks">${reads}</g>`, above: `${app}${pills}${isles}` };
}
