/** What stands and drives in the street of a small shop: the shop itself, a van, and a small thing that flies from one place to another. */
import { seen, type At, type World } from '../kit/iso.ts';
import { Track } from '../kit/track.ts';
import { box, leftSide, painted, rightSide } from './parts.ts';

export interface Front { readonly name: string; readonly board: readonly [string, string, string, string]; /** The stripes of the sun roof. */ readonly roof: readonly [string, string]; /** What lies in the window. */ readonly goods: string }
const YOURS: Front = { name: 'YOUR SHOP', board: ['#2f7a3b', '#1f5429', '#34783c', '#c9f5c4'], roof: ['#e2574c', '#fff'], goods: '' };

/** A shop: a door, two windows, a striped sun roof, and its name. */
export function shop(world: World, { name, board, roof, goods }: Front = YOURS): string {
  const [w, d, h] = [96, 74, 44];
  const stripes = (wide: number) => Array.from({ length: Math.round(wide / 12) }, (_, i) => `<path d="M${i * 12} -36h12v13q-6 5 -12 0Z" fill="${roof[i % 2]}"/>`).join('');
  return box([0, 0], { w, d, h }, painted(world, ['#fff8ea', '#d9c6a5', '#f3e5c8', '#fff']))
    + leftSide([0, 0], w, d, `<rect x="10" y="-26" width="44" height="17" rx="2" fill="#bfe8f2"/>${goods}<path d="M64 0V-24Q64 -27 67 -27H81Q84 -27 84 -24V0Z" fill="#7a4a2c"/><circle cx="80" cy="-12" r="1.6" fill="#ffc83a"/>${stripes(96)}`)
    + rightSide([0, 0], w, d, `<rect x="16" y="-26" width="42" height="17" rx="2" fill="#d6f3f9"/>${stripes(72)}`)
    + box([0, d / 2 - 6, h], { w: 78, d: 6, h: 17 }, painted(world, board))
    + leftSide([0, d / 2 - 6, h], 78, 6, `<text class="board" x="39" y="-4.500">${name}</text>`);
}

/** A van that looks to the lower left. Its [0, 0] is its middle on the floor. */
export function van(world: World, [top, left, right]: readonly [string, string, string], name: string): string {
  const [w, d] = [34, 46];
  const wheel = (x: number) => `<circle cx="${x}" cy="-1" r="6.5" fill="#1d2430"/><circle cx="${x}" cy="-1" r="2.6" fill="#aeb8c8"/>`;
  return '<ellipse cx="-5" cy="4" rx="47" ry="22" fill="#000" fill-opacity=".22"/>'
    + box([0, -12, 5], { w, d, h: 34 }, painted(world, [top, left, right, '#fff']))
    + box([0, 21, 5], { w, d: 20, h: 21 }, painted(world, [top, left, right, '#fff']))
    + leftSide([0, 21, 5], w, 20, '<rect x="4" y="-19" width="26" height="9" rx="2" fill="#bfe8f2"/><circle cx="6" cy="-4" r="2" fill="#ffe08a"/><circle cx="28" cy="-4" r="2" fill="#ffe08a"/>')
    + rightSide([0, 21, 5], w, 20, '<rect x="3" y="-18" width="11" height="8" rx="1.500" fill="#d6f3f9"/>')
    + rightSide([0, -12, 5], w, d, `<text class="board" x="23" y="-14">${name}</text>`)
    + rightSide([0, 0, 0], w, 62, `${wheel(12)}${wheel(50)}`);
}

/** A small thing that goes from one place to another in a bow, and is gone there. */
export const flight = (a: At, b: At, at: number, long: number, { part = 1, goes = 0.15 }: { part?: number; goes?: number } = {}): Track => {
  const [[ax, ay], [bx, by]] = [seen(a), seen(b)];
  const [x, y] = [ax + (bx - ax) * part, ay + (by - ay) * part];
  const half = (long - 0.2) / 2;
  return new Track({ o: 0, x: ax, y: ay, s: 0.6 }).to(at, 0.2, { o: 1, s: 1 }).to(at + 0.2, half, { x: (ax + x) / 2, y: Math.min(ay, y) - 18 }, 'out').to(at + 0.2 + half, half, { x, y }, 'in').to(at + long, goes, { o: 0, s: 0.7 });
};
