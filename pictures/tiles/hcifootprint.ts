/** An app with four buttons, and two who use it: a person and a robot. One button needs a yes from the person first. */
import { Scene, seen, type At } from '../kit/iso.ts';
import { helper, OWNER, person } from '../kit/person.ts';
import { Track } from '../kit/track.ts';
import { WORLDS } from '../worlds.ts';
import { SIZE, type Tile } from './tile.ts';

const pointer = (fill: string) => `<path d="M0 0L4.5 21L9.5 14.5L17.5 14Z" fill="${fill}" stroke="#04282c" stroke-width="1.6" stroke-linejoin="round"/>`;

export function hcifootprint(): Tile {
  const s = new Scene(WORLDS.hcifootprint, SIZE);
  s.block([0, 0], '', { w: 224, d: 168, h: 12, kind: 'panel' });
  s.block([0, -62, 12], '', { w: 200, d: 22, h: 3, kind: 'bar' });
  const spots = [[-52, -14], [52, -14], [-52, 44], [52, 44]] as const;
  const buttons = spots.map(([x, y], i) => s.block([x, y, 12], '', { w: 84, d: 40, h: 9, over: 200, kind: i === 3 ? 'asks' : '' }));
  const press = (i: number, from: number, long = 0.9) => buttons[i]!.works.push([from, from + long]);
  press(0, 1.2);
  press(1, 3);
  press(3, 6.6, 1.6);

  // the two pointers, each from its own side
  const over = (i: number): { x: number; y: number } => { const [x, y] = seen([...spots[i]!, 24] as unknown as At); return { x: x - 4, y: y - 2 }; };
  const [left, right] = [{ x: -128, y: 46 }, { x: 132, y: 30 }];
  s.thing([0, 0], pointer('#ffc83a'), new Track(left).to(0.3, 0.8, over(0)).to(2.2, 0.8, { x: over(0).x - 40, y: over(0).y + 36 }), 'air', 500);
  s.thing([0, 0], pointer('#8df0ff'), new Track(right).to(2, 0.9, over(1)).to(3.9, 0.7, over(3)).to(8.2, 0.7, right), 'air', 501);

  // the button that asks
  const [asks, yes] = [4.7, 6];
  const [bx, by] = seen([...spots[3]!, 30] as unknown as At);
  s.thing([0, 0], (follow) => `<g ${follow(new Track({ o: 0, s: 0.5, x: bx + 14, y: by }).to(asks, 0.35, { o: 1, s: 1 }, 'back').to(8.2, 0.3, { o: 0 }))}><path class="paper" d="M-19 -52H19Q27 -52 27 -44V-22Q27 -14 19 -14H5L0 -5L-5 -14H-19Q-27 -14 -27 -22V-44Q-27 -52 -19 -52Z"/>`
    + `<g ${follow(new Track().to(yes, 0.2, { o: 0 }))}><path d="M-5 -39.500Q-4.500 -45 1 -44.500Q7 -43.500 5.500 -38Q4 -35 .5 -33.500V-30" fill="none" stroke="#04363a" stroke-width="3.6" stroke-linecap="round"/><circle cx=".5" cy="-23.500" r="2.400" fill="#04363a"/></g>`
    + `<g ${follow(new Track({ o: 0, s: 0.5 }).to(yes, 0.3, { o: 1, s: 1 }, 'back'))}><path d="M-10 -33L-3 -26L11 -41" fill="none" stroke="#0c8a57" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></g></g>`, undefined, 'air', 900);
  s.thing([-54, 132], (follow) => person({ ...OWNER, arm: follow(new Track({ r: 0 }).to(yes - 0.4, 0.3, { r: -125 }, 'back').to(yes + 1.4, 0.4, { r: 0 })) }));
  s.thing([146, -40, 26], helper(), new Track().to(0.2, 1.2, { y: -5 }).to(1.8, 1.2, { y: 0 }).to(3.4, 1.2, { y: -5 }).to(5, 1.2, { y: 0 }).to(6.6, 1.2, { y: -5 }).to(8, 1, { y: 0 }));
  s.room([-54, 132], { w: 20, d: 20, h: 40 });
  s.room([146, -40], { w: 30, d: 30, h: 60 });
  return { picture: s.done(0.4), still: 7.4 };
}
