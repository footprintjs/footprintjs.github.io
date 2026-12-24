/** A robot asks two tools, and the record gets a line for each. Then what it says is held against the record: one line is right, one is not. */
import { Scene, stay, type At } from '../kit/iso.ts';
import { helper } from '../kit/person.ts';
import { Track } from '../kit/track.ts';
import { WORLDS } from '../worlds.ts';
import { SIZE, type Tile } from './tile.ts';

const GEAR = '<circle r="8.5" fill="none" stroke="#fff3cf" stroke-width="5"/><path d="M0 -13V13M-13 0H13M-9 -9L9 9M9 -9L-9 9" stroke="#fff3cf" stroke-width="3.4"/><circle r="4" fill="#7f5c05"/>';
const GLASS = '<circle cx="-2" cy="-2" r="8.5" fill="none" stroke="#fff3cf" stroke-width="4"/><path d="M4.5 4.5L12 12" stroke="#fff3cf" stroke-width="5" stroke-linecap="round"/>';

export function agentfootprint(): Tile {
  const s = new Scene(WORLDS.agentfootprint, SIZE);
  const middle: At = [-40, 40];
  s.way([[middle, [-40, -78]], [middle, [96, 40]]]);
  const home = s.block(middle, '', { w: 78, d: 78 });
  const tools = [s.block([-40, -78], '', { w: 58, d: 58, h: 24 }), s.block([96, 40], '', { w: 58, d: 58, h: 24 })];
  [GEAR, GLASS].forEach((mark, i) => s.thing([...tools[i]!.at.slice(0, 2), tools[i]!.top] as unknown as At, `<g transform="scale(1 .62)">${mark}</g>`, undefined, 'stands', 60));
  s.thing([middle[0], middle[1], 58], helper(), new Track().to(0.2, 1, { y: -5 }).to(1.4, 1, { y: 0 }).to(2.6, 1, { y: -5 }).to(3.8, 1, { y: 0 }));

  // it goes to a tool and comes back, and the record gets a line
  const board: At = [132, -108];
  const speed = 150;
  const first = s.walk([stay(home, 0.1), stay(tools[0]!, 0.5), home], 0.4, { speed, fades: 1.2 });
  const second = s.walk([stay(home, 0.1), stay(tools[1]!, 0.5), home], first[2]! + 0.2, { speed, fades: 1.2 });
  const lines = [first[1]! + 0.5, second[1]! + 0.5];
  const says = second[2]! + 0.4;
  const ends = says + 4;
  const line = (y: number, wide: number, kind: string) => `<rect class="${kind}" x="-44" y="${y}" width="${wide}" height="9" rx="4.5"/>`;
  s.thing(board, (follow) => '<path d="M-34 0V-22M34 0V-22" stroke="#2f2000" stroke-width="5"/><rect class="sheet" x="-58" y="-104" width="116" height="84" rx="9"/>'
    + '<circle cx="-42" cy="-90" r="4.5" fill="#ffc83a"/><rect x="-32" y="-93" width="44" height="6" rx="3" fill="#d8c48d"/>'
    + lines.map((at, i) => `<g ${follow(new Track({ o: 0, sx: 0.2 }).to(at, 0.35, { o: 1, sx: 1 }, 'out').to(ends, 0.4, { o: 0 }))}>${line(-74 + i * 24, i ? 52 : 66, 'inkline')}</g>`).join(''), undefined, 'stands', 0);
  // what it says, and the check of each line
  s.thing([middle[0], middle[1], 88], (follow) => `<g ${follow(new Track({ o: 0, s: 0.6 }).to(says, 0.35, { o: 1, s: 1 }, 'back').to(ends, 0.3, { o: 0 }))}><path class="bubble" d="M-54 -58H40Q50 -58 50 -48V-18Q50 -8 40 -8H4L-6 6L-10 -8H-54Q-64 -8 -64 -18V-48Q-64 -58 -54 -58Z"/>${line(-48, 66, 'claim')}${line(-29, 52, 'claim')}</g>`);
  const mark = (at: number, y: number, kind: string, d: string) => (follow: (track: Track) => string) => `<g transform="translate(40 ${y})"><g ${follow(new Track({ o: 0, s: 0.3 }).to(at, 0.35, { o: 1, s: 1 }, 'back').to(ends, 0.3, { o: 0 }))}><circle class="${kind}" r="11"/><path d="${d}" fill="none" stroke="#2b1e00" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g></g>`;
  s.thing(board, mark(says + 0.9, -70, 'right', 'M-4.5 .5L-1 4L5 -3.5'), undefined, 'air');
  s.thing(board, mark(says + 1.5, -46, 'wrong', 'M-4 -4L4 4M4 -4L-4 4'), undefined, 'air');
  s.room([middle[0], middle[1]], { w: 40, d: 40, h: 136 });
  s.room([132, -108], { w: 120, d: 30, h: 90 });
  return { picture: s.done(0.3), still: ends - 0.5 };
}
