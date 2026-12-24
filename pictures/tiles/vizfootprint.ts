/** Bars that grow, a robot that points at one of them, and a second chart that follows. */
import { Scene, seen, type At } from '../kit/iso.ts';
import { helper, person, SECOND } from '../kit/person.ts';
import { Track } from '../kit/track.ts';
import { WORLDS } from '../worlds.ts';
import { SIZE, type Tile } from './tile.ts';

const HIGH = [34, 58, 46, 96, 70] as const;
const PICKED = 3;

export function vizfootprint(): Tile {
  const s = new Scene(WORLDS.vizfootprint, SIZE);
  s.block([-6, 0], '', { w: 236, d: 66, h: 8, kind: 'panel' });
  const picks = 3.1;
  const ends = picks + 4.6;
  HIGH.forEach((h, i) => {
    const bar = s.block([-94 + i * 44, 0, 8], '', { w: 30, d: 34, h, over: 200 + i });
    bar.drops(0.2 + i * 0.16, 0.6, 26);
    if (i === PICKED) bar.works.push([picks, ends]);
  });
  // the second chart is a line on the floor: it bends when the bar is picked
  s.block([-6, 96], '', { w: 236, d: 56, h: 8, kind: 'panel' });
  const points = (ys: readonly number[]) => ys.map((y, i) => seen([-100 + i * 47, 96 + y, 9]).map((n) => n.toFixed(1)).join(' ')).join('L');
  const drawn = (ys: readonly number[], kind: string, track: Track) => s.thing([0, 0], (follow) => `<path class="${kind}" pathLength="1" d="M${points(ys)}" ${follow(track)}/>`, undefined, 'stands', 900);
  drawn([14, 6, 10, -2, 2], 'curve pale-curve', new Track({ line: 0 }).to(1, 1, { line: 1 }));
  drawn([12, -4, 4, -18, -14], 'curve', new Track({ o: 0, line: 0 }).to(picks + 0.4, 0.05, { o: 1 }).to(picks + 0.4, 0.9, { line: 1 }).to(ends, 0.3, { o: 0 }));

  const [bx, by] = seen([-94 + PICKED * 44, 0, 8 + HIGH[PICKED]!]);
  const waits = { x: 118, y: -84 };
  s.thing([0, 0], helper(), new Track(waits).to(picks - 1, 0.9, { x: bx + 42, y: by - 14 }).to(ends, 0.9, waits), 'air', 900);
  const stood: At = [-128, 92];
  s.thing(stood, (follow) => person({ ...SECOND, arm: follow(new Track({ r: 0 }).to(1.2, 0.3, { r: -120 }, 'back').to(2.6, 0.3, { r: 0 }).to(picks + 1.6, 0.3, { r: -120 }, 'back').to(picks + 3, 0.3, { r: 0 })) }));
  const bubble = (from: number, to: number, inner: string) => s.thing([stood[0], stood[1], 56], (follow) => `<g ${follow(new Track({ o: 0, s: 0.5 }).to(from, 0.3, { o: 1, s: 1 }, 'back').to(to, 0.25, { o: 0 }))}><path class="paper" d="M-14 -36H14Q21 -36 21 -29V-11Q21 -4 14 -4H5L0 4L-5 -4H-14Q-21 -4 -21 -11V-29Q-21 -36 -14 -36Z"/>${inner}</g>`);
  bubble(1.2, 2.8, '<path d="M-5 -26.500Q-4.500 -32 1 -31.500Q6.500 -30.500 5 -25.500Q4 -23 .5 -21.500V-18" fill="none" stroke="#2a1260" stroke-width="3.400" stroke-linecap="round"/><circle cx=".5" cy="-11.500" r="2.300" fill="#2a1260"/>');
  bubble(picks + 1.6, picks + 3.4, '<path d="M-8 -20L-2.500 -14L9 -27" fill="none" stroke="#6b3fd0" stroke-width="4.400" stroke-linecap="round" stroke-linejoin="round"/>');
  s.room([stood[0], stood[1]], { w: 20, d: 20, h: 86 });
  s.room([-94 + PICKED * 44, 0], { w: 70, d: 34, h: 124 });
  return { picture: s.done(0.4), still: picks + 2.4 };
}
