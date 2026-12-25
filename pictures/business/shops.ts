/**
 * Two shops on one library: a shop for children's clothes and a chocolate shop, each with its own words. The shops and their
 * words come with Smallbusiness (../../record/business/words.json), and the two shopkeepers from the film in two languages.
 */
import { readFileSync } from 'node:fs';
import { Scene, type At } from '../kit/iso.ts';
import { Track } from '../kit/track.ts';
import { WORLDS } from '../worlds.ts';
import { inAbaya, inApron } from './keepers.ts';
import type { Told } from './plan.ts';
import { shop } from './street.ts';

export interface Shop { readonly type: string; readonly name: string; readonly says: Readonly<Record<string, string>> }
export const shops = (JSON.parse(readFileSync(new URL('../../record/business/words.json', import.meta.url), 'utf8')) as { readonly shops: readonly Shop[] }).shops;

const world = WORLDS.smallbusiness;
const dress = (x: number, fill: string) => `<path d="M${x - 2.5} -23.500h5l1 5l3 8h-13l3 -8Z" fill="${fill}"/>`;
const box = (x: number, fill: string) => `<rect x="${x - 5}" y="-17" width="10" height="7.500" rx="1" fill="${fill}"/><path d="M${x} -17v7.500M${x - 5} -14h10" stroke="#ffd25e" stroke-width="1.300"/>`;
const POT = '<path d="M41 -9.500Q38.500 -15 42.500 -18Q41.500 -22 44 -24Q46.500 -22 45.500 -18Q49.500 -15 47 -9.500ZM41 -17L36.500 -19.500L40 -13Z" fill="#d4a64a"/>';
const PALM = '<ellipse rx="16" ry="7" fill="#000" fill-opacity=".25"/><path d="M-3 0Q2 -24 -2 -50L3 -50Q7 -24 4 0Z" fill="#a8744a"/>'
  + [[-30, -44], [-22, -66], [4, -76], [26, -62], [30, -42]].map(([x, y]) => `<path d="M0 -50Q${x! * 0.5} ${y! - 6} ${x} ${y! + 6}Q${x! * 0.6} ${y! + 6} 0 -50Z" fill="#54b46a" stroke="#2c7a40" stroke-width="1"/>`).join('');
const TREE = '<ellipse rx="16" ry="7" fill="#000" fill-opacity=".25"/><path d="M-3 0V-22H3V0Z" fill="#8a5a36"/><circle cy="-38" r="19" fill="#6cc27a"/><circle cx="-7" cy="-43" r="9" fill="#8ad697" fill-opacity=".7"/>';

export function shopsPicture(): Told {
  const [clothes, chocolate] = shops;
  if (clothes?.type !== 'kids-boutique' || chocolate?.type !== 'chocolate-shop') throw new Error('The library has other shops than the picture.');
  const terms = Object.keys(clothes.says);
  const s = new Scene(world, [400, 214], { letters: 1.05 });
  const [left, right]: [At, At] = [[-66, 66], [60, -60]];
  const places = [[left, clothes, inApron, TREE], [right, chocolate, inAbaya, PALM]] as const;
  const long = 1.9;
  const ends = 0.4 + terms.length * long;
  for (const [i, [[x, y], { says }, keeper, tree]] of places.entries()) {
    const front = i
      ? { name: 'CHOCOLATE', board: ['#8a4a34', '#4a2418', '#6b3a2a', '#f3d2b8'], roof: ['#6b3a2a', '#ffe7c2'], goods: box(18, '#6b3a2a') + box(31, '#2f8f83') + POT } as const
      : { name: 'CLOTHES', board: ['#d4709c', '#8f3f66', '#b85a86', '#ffdcea'], roof: ['#e8a0bf', '#fff'], goods: dress(18, '#ff7a59') + dress(32, '#5b8fd8') + dress(46, '#ffc83a') } as const;
    s.thing([x - 6, y - 6], shop(world, front), undefined, 'stands', 0);
    s.room([x - 6, y - 6], { w: 96, d: 74, h: 62 });
    const grows: At = i ? [x + 48, y - 66] : [x - 74, y + 22];
    s.thing(grows, tree, undefined, 'stands', -40);
    s.room(grows, { w: 36, d: 36, h: 50 });
    const stands: At = [x + 66, y + 34];
    s.room(stands, { w: 30, d: 30, h: 72 });
    const arm = new Track({ r: 0 });
    terms.forEach((term, k) => {
      const at = 0.4 + k * long + i * 0.25;
      s.sign([stands[0], stands[1], 74], says[term]!, at, k + 1 < terms.length ? at + long - 0.25 : ends + 0.6, i ? 'why' : 'paper');
      arm.to(at, 0.3, { r: -120 }, 'back').to(at + 1.1, 0.3, { r: 0 });
    });
    s.thing(stands, (follow) => `<g transform="scale(1.4)">${keeper(follow(arm))}</g>`, undefined, 'stands', 20);
  }
  return { picture: s.done(0.4, ends + 0.9), still: 1.4, turns: [0] };
}
