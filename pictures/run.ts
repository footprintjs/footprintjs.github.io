/**
 * The picture at the top of the page: a flow stands there, it runs and leaves footprints, somebody asks why, and the
 * walk back lights up only the steps behind the answer. Names, values, order and the way back come from ../record.
 */
import { readFileSync } from 'node:fs';
import { Scene, seen, stay, type At, type Block, type Picture } from './kit/iso.ts';
import { OWNER, person } from './kit/person.ts';
import { Track } from './kit/track.ts';
import { WORLDS } from './worlds.ts';

interface Kept { readonly boxes: Readonly<Record<string, string>>; readonly ways: readonly (readonly [from: string, to: string])[]; readonly ran: readonly string[]; readonly state: { readonly daysAgo: number; readonly points: number; readonly answer: string }; readonly behindTheAnswer: readonly string[]; readonly says: string }
const kept = JSON.parse(readFileSync(new URL('../record/refund.json', import.meta.url), 'utf8')) as Kept;

/** The boxes of the flow and what leads where, as the library draws them from the code, and where each stands on the floor. */
export const FLOW = { boxes: kept.boxes, ways: kept.ways } as const;
export const PLACES: Readonly<Record<string, At>> = { asked: [0, 0], find: [150, 0], points: [150, 118], rule: [300, 118], pay: [300, 6], no: [300, 236] };

/** For a longer story around the run: when it begins, how much quicker it goes, and how long its last look stays without the signs. */
export interface Around { readonly start?: number; /** From one block to the next, while they come down. */ readonly each?: number; readonly quick?: number; readonly stays?: number; /** How long the found way can be looked at. */ readonly looks?: number }

export interface Told { readonly picture: Picture; /** Where each step is in it. */ readonly steps: Readonly<Record<string, readonly [number, number]>>; /** When each block is down, in the same order. */ readonly landed: readonly number[]; /** When the walk back is over. */ readonly walked: number; readonly still: number; /** When each of its three parts begins. */ readonly turns: readonly number[]; /** What the library prints about the answer. */ readonly says: string }

export function runPicture({ start = 0, each = 0.16, quick = 1, stays = 0, looks = 3.4 }: Around = {}): Told {
  if (kept.ran.join() !== 'asked,find,points,rule,no' || kept.behindTheAnswer.join() !== 'no,rule,find,asked') throw new Error('The run is no longer the one that the picture shows.');
  const s = new Scene(WORLDS.run, [400, 372], { letters: 1.12 });
  const big = { w: 104, d: 62, back: 17 };
  if (Object.keys(FLOW.boxes).join() !== Object.keys(PLACES).join()) throw new Error('The flow has other steps than the picture.');
  s.way([[[-76, 0], [150, 0], [150, 118], [300, 118], [300, 236]], [[300, 118], [300, 6]]]);

  // the flow comes first
  const blocks: Record<string, Block> = {};
  const drop = 0.5;
  const comes = (i: number) => start + 0.1 + i * each;
  Object.entries(PLACES).forEach(([id, at], i) => {
    // a name lies where nobody walks: in front, when they come from behind
    blocks[id] = s.block(at, FLOW.boxes[id]!, ['points', 'no', 'pay'].includes(id) ? { ...big, back: -15 } : big);
    blocks[id].drops(comes(i), drop, 46);
  });
  const landed = Object.keys(PLACES).map((_, i) => comes(i) + drop);
  const stands = Math.max(start + 1.9 / quick, landed.at(-1)! + 0.4);

  // then it runs
  const { asked, find, points, rule, no } = blocks as Record<string, Block>;
  const way = [[-78, 0], stay(asked!, 0.35 / quick), stay(find!, 0.55 / quick), stay(points!, 0.55 / quick), stay(rule!, 0.9 / quick), stay(no!, 0.6)] as const;
  const speed = 175 * quick;
  // when the run is over: the ways between the steps, and the time on them
  const answered = stands + (72 + 6 + 150 + 118 + 150 + 118) / speed + (0.35 + 0.55 + 0.55 + 0.9) / quick + 0.2;
  const asks = answered + 1.5 / quick;
  const back = asks + 1.2 / quick;
  const pace = 0.95 / quick;
  const walked = back + kept.behindTheAnswer.length * pace + looks;
  const ends = walked + stays;
  const came = s.walk(way, stands, { speed, until: ends });
  if (Math.abs(came.at(-1)! + 0.2 - answered) > 0.01) throw new Error(`The run ends at ${came.at(-1)}, not at ${answered - 0.2}.`);
  /** Where a sign stands on a block: at its far corner, away from the name. */
  const corner = (block: Block): At => [block.at[0] - block.w * 0.33, block.at[1] - block.d * 0.4, block.top];
  s.sign(corner(find!), `${kept.state.daysAgo} days ago`, came[2]! + 0.1, came[2]! + 1.5 / quick);
  s.sign(corner(points!), `${kept.state.points} points`, came[3]! + 0.1, came[3]! + 1.4 / quick);
  s.sign(corner(rule!), 'no', came[4]! + 0.2, came[4]! + 1.4 / quick, 'no');

  // somebody asks why
  const stood: At = [214, 262];
  s.thing(stood, (follow) => person({ ...OWNER, arm: follow(new Track({ r: 0 }).to(asks, 0.3, { r: -120 }, 'back')) }), new Track({ o: 0, y: 6 }).to(answered + 0.4, 0.4, { o: 1, y: 0 }));

  // and the record is walked back, only over the steps behind the answer
  const steps = kept.behindTheAnswer.map((id) => blocks[id]!);
  s.sign(corner(no!), kept.state.answer, answered, walked);
  s.sign([stood[0], stood[1], 40], 'Why?', asks, walked, 'why');
  steps.forEach((block, i) => {
    const at = back + i * pace;
    block.found.push([at, ends]);
    const next = steps[i + 1];
    if (!next) return;
    // from the edge of one block to the edge of the next, whichever edges are nearest
    const edges = ({ at: [x, y], w, d, top }: Block) => [[-w, -d], [w, -d], [w, d], [-w, d]].map(([dx, dy]) => seen([x + dx! * 0.42, y + dy! * 0.4, top]));
    const pairs = edges(block).flatMap((from) => edges(next).map((to) => ({ from, to, far: Math.hypot(to[0] - from[0], to[1] - from[1]) })));
    const { from, to } = pairs.reduce((best, pair) => (pair.far < best.far ? pair : best));
    const line = `M${from.map((n) => n.toFixed(1)).join(' ')}L${to.map((n) => n.toFixed(1)).join(' ')}`;
    s.thing([0, 0], (follow) => `<path class="thread" pathLength="1" d="${line}" ${follow(new Track({ o: 0, line: 0 }).to(at + 0.25, 0.05, { o: 1 }).to(at + 0.25, 0.65, { line: 1 }).to(ends, 0.4, { o: 0 }))}/>`, undefined, 'air', -900 + i);
  });
  s.sign(corner(rule!), `${kept.state.daysAgo} days > 30`, back + pace + 0.2, walked);
  s.sign(corner(find!), `${kept.state.daysAgo} days ago`, back + 2 * pace + 0.2, walked);
  const picture = s.done(0.6);
  return { picture, steps: Object.fromEntries(Object.entries(blocks).map(([id, { at }]) => [id, picture.place(at)])), landed, walked, still: ends - 0.5, turns: [0, stands, asks], says: kept.says };
}
