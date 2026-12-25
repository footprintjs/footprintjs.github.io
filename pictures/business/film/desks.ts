/** The desks where the question goes, one after the other, and the calendar above them. */
import { Track } from '../../kit/track.ts';
import { at, FLOOR, moving, TALL, type Follow } from './parts.ts';
import { actor, plate, type Poses } from './people.ts';

export const DESKS = [{ who: 'support', name: 'Support', x: 150 }, { who: 'agent', name: 'Level 2', x: 248 }, { who: 'developer', name: 'Developer', x: 346 }] as const;

export function desks(follow: Follow, comes: readonly number[]): string {
  const line = DESKS.map(({ who, name, x }, i) => {
    const got = comes[i]!;
    const poses: Poses = [[0, `${who} listens`], [got + 0.05, `${who} ${who === 'developer' ? 'wonders' : 'shrugs'}`], ...(comes[i + 1] ? [[comes[i + 1]! - 0.5, `${who} listens`] as const] : [])];
    return at(x, FLOOR, `${actor(follow, poses)}${plate(-TALL - 16, name)}`);
  }).join('');
  const days = [0, ...comes.slice(1)].map((when, i, all) => {
    const page = new Track({ o: i ? 0 : 1, sy: 1 });
    if (i) page.to(when - 0.3, 0.01, { o: 1, sy: 0.1 }).to(when - 0.29, 0.3, { sy: 1 }, 'back');
    if (all[i + 1]) page.to(all[i + 1]! - 0.2, 0.05, { o: 0 });
    return moving(follow(page), `<text class="told" y="-3">Day</text><text class="told large" y="22">${i + 1}</text>`);
  }).join('');
  return `${line}${at(200, 62, `<rect x="-30" y="-34" width="60" height="68" rx="8" fill="#fff" stroke="#3a3330" stroke-opacity=".2" stroke-width="1.500"/><path d="M-30 -18v-8q0 -8 8 -8h44q8 0 8 8v8Z" fill="#c93a2c"/><path d="M-15 -39v10M15 -39v10" stroke="#7a2318" stroke-width="3.500" stroke-linecap="round"/>${days}`)}`;
}

/** The question on its slip, from hand to hand. It begins with the owner at `from`. */
export function slip(follow: Follow, comes: readonly number[], from: number, gone: number): string {
  const track = new Track({ o: 0, x: from, y: 206, r: -8, s: 0.5 }).to(comes[0]! - 0.85, 0.25, { o: 1, s: 1 }, 'back');
  DESKS.forEach(({ x }, i) => {
    const when = comes[i]! - 0.55;
    const here = i ? DESKS[i - 1]!.x : from;
    track.to(when, 0.28, { x: (here + x) / 2, y: 128, r: 10 }, 'out').to(when + 0.28, 0.28, { x, y: 208, r: -6 }, 'in');
  });
  track.to(gone, 0.3, { o: 0 });
  return moving(follow(track), '<rect x="-25" y="-14" width="50" height="28" rx="5" fill="#ffc83a" stroke="#b98408" stroke-width="1.200"/><text class="told" y="4.500">Why?</text>');
}
