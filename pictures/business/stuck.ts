/**
 * The second part of the story at the top of the page of Smallbusiness: an order gets stuck, the shop walks back over its own
 * steps to the cause, asks the owner, and puts it right once. What happens comes from ../../record/business.
 * The first part, which leads here, is in film/film.ts.
 */
import { readFileSync } from 'node:fs';
import { Scene, seen, stay, type At, type Block } from '../kit/iso.ts';
import { Track } from '../kit/track.ts';
import { WORLDS } from '../worlds.ts';
import type { Told } from './plan.ts';
import { flight, shop, van } from './street.ts';

interface Kept {
  readonly ran: readonly string[]; readonly prices: number; readonly status: string; readonly back: { readonly nodes: Readonly<Record<string, { readonly stageId: string }>> };
  readonly asked: { readonly says: string; readonly asks: string }; readonly beforeYes: { readonly status: string; readonly secondCarrierAsked: number };
  readonly answers: readonly { readonly what: string; readonly outcome: string; readonly order: string }[]; readonly order: { readonly price: { readonly cents: number } }; readonly secondCarrierAsked: number;
}
const kept = JSON.parse(readFileSync(new URL('../../record/business/stuck.json', import.meta.url), 'utf8')) as Kept;
/** The steps on the way back, without the last one, which only wrote down "stuck". */
const BACK = ['can-go', 'price', 'order'] as const;

const world = WORLDS.smallbusiness;
const PARCEL = '<g transform="translate(0 -8)"><path d="M-13 -5L0 1.500V15L-13 8.500Z" fill="#c98f55"/><path d="M13 -5L0 1.500V15L13 8.500Z" fill="#e2b07a"/><path d="M-13 -5L0 -11.500L13 -5L0 1.500Z" fill="#ffdfb8"/><path d="M-6.500 -8.200L6.500 -1.800V3" fill="none" stroke="#e2574c" stroke-width="2.400"/></g>';
/** Small dresses in the window of the shop. */
const DRESSES = [['#c56f7c', 17], ['#8d7ab8', 32], ['#5f9a8c', 47]].map(([fill, x]) => `<path d="M${Number(x) - 2.5} -23.500h5l-.5 5l4 7.500h-12l4 -7.500Z" fill="${fill}"/>`).join('');
const question = '<circle r="12" fill="#ffc83a"/><text class="coin" y="5">?</text>';

export interface Stuck extends Told {
  /** Where each step is in the picture, and where there is room for the owner. */
  readonly steps: Readonly<Record<string, readonly [number, number]>>;
  readonly owner: readonly [number, number];
  /** When the owner asks why, sees the question of the shop, says yes, and says it once more. */
  readonly asks: Readonly<Record<'why' | 'sees' | 'yes' | 'again', number>>;
  /** When its last look is over. */
  readonly ends: number;
  /** What the record says at each step: its name in the log, or what it found. */
  readonly wrote: Readonly<Record<string, string>>;
}

/** It begins at `start`. The owner comes in from the first part, and is there from `comes` on. */
export function stuckPicture({ start, comes }: { readonly start: number; readonly comes: number }): Stuck {
  const { ends } = tell(Infinity, start, comes);
  const { s, places, owner, asks, answers } = tell(ends, start, comes);
  const picture = s.done(0.5, ends + 0.7);
  const steps = Object.fromEntries(Object.entries(places).map(([id, at]) => [id, picture.place(at)]));
  return { picture, still: ends - 0.3, turns: [start, asks.why, asks.sees, asks.yes], answers, steps, owner: picture.place(owner), asks, ends, wrote: { ...Object.fromEntries(kept.ran.map((id) => [id, id])), price: `prices: ${kept.prices}`, 'can-go': kept.status } };
}

function tell(until: number, start: number, comes: number): { readonly s: Scene; readonly ends: number; readonly asks: Stuck['asks']; readonly places: Readonly<Record<string, At>>; readonly owner: At; readonly answers: readonly number[] } {
  const found = Object.values(kept.back.nodes).map(({ stageId }) => stageId);
  const answers = kept.answers.map(({ outcome, order }) => `${outcome} ${order}`).join();
  if (kept.ran.join() !== 'order,paid,price,can-go,stuck' || found.join() !== `stuck,${BACK.join()}` || kept.prices !== 0 || kept.beforeYes.status !== 'stuck' || kept.beforeYes.secondCarrierAsked !== 0
    || answers !== 'invalid-decision stuck,applied sent,already-applied sent' || kept.secondCarrierAsked !== 1) throw new Error('The run is no longer the one that the picture shows.');
  const s = new Scene(world, [400, 300], { letters: 1.1 });
  const size = { w: 98, d: 60, letters: 1.02 };
  const blocks: Readonly<Record<string, Block>> = {
    order: s.block([-28, 148], 'Order', { ...size, back: 17 }),
    paid: s.block([90, 148], 'Paid', { ...size, back: -15 }),
    price: s.block([90, 30], 'Delivery price', { ...size, back: 17, letters: 0.92 }),
    'can-go': s.block([208, 30], 'Can it go?', { ...size, back: -15 }),
  };
  const { order, paid, price, 'can-go': go } = blocks as Record<string, Block>;
  s.way([[[-28, 226], order!.at, paid!.at, price!.at, go!.at]]);
  const store: At = [-112, 4];
  const [first, second]: [At, At] = [[2, -118], [92, -104]];
  s.thing(store, shop(world, { name: 'YOUR SHOP', board: ['#a9565f', '#7c3a43', '#914750', '#f6d3d6'], roof: ['#e79aa6', '#fff'], goods: DRESSES }), undefined, 'stands', 0);
  s.room(store, { w: 96, d: 74, h: 66 });
  for (const at of [first, second]) s.room(at, { w: 40, d: 70, h: 44 });
  const above = ([x, y]: At, z = 46): At => [x, y, z];
  const corner = ({ at: [x, y], w, d, top }: Block): At => [x - w * 0.3, y - d * 0.35, top];
  const over = ({ at: [x, y], top }: Block): At => [x, y, top + 12];
  const owner: At = [-6, 36];

  // the order runs, and the carrier sends no price
  const starts = start + 0.4;
  const came = s.walk([[-28, 226], stay(order!, 0.5), stay(paid!, 0.5), stay(price!, 1.9), stay(go!, 0.5)], starts, { speed: 150, until });
  const asks = came[3]! + 0.1;
  const flies = (what: string, a: At, b: At, at: number, long: number, more = {}) => s.thing([0, 0], (follow) => `<g ${follow(flight(a, b, at, long, more))}>${what}</g>`);
  flies(question, over(price!), above(first, 30), asks, 0.8);
  s.sign(above(first, 44), 'no price', asks + 0.9, asks + 2.6, 'no');
  const stuck = came[4]! + 0.3;

  // the shop walks back over its own steps: "Paid" is not on the way
  const back = stuck + 1.6;
  const pace = 0.95;
  const tells = back + BACK.length * pace + 0.3;
  const yes = tells + 2.9;
  const right = yes + 3.2;
  s.thing(over(go!), PARCEL, new Track({ o: 0, y: -10 }).to(came[4]!, 0.3, { o: 1, y: 0 }).to(right + 0.2, 0.15, { o: 0 }));
  s.sign(corner(go!), 'Stuck', stuck, right - 0.1, 'no');
  s.sign(above(owner, 64), 'Why?', back - 0.8, back + 1.2);
  const steps = BACK.map((id) => blocks[id]!);
  const again = right + 1.5;
  const ends = again + 3.4;
  steps.forEach((block, i) => {
    const at = back + i * pace;
    block.found.push([at, i ? yes : yes + 0.2]);
    const next = steps[i + 1];
    if (!next) return;
    const edges = ({ at: [x, y], w, d, top }: Block) => [[-w, -d], [w, -d], [w, d], [-w, d]].map(([dx, dy]) => seen([x + dx! * 0.42, y + dy! * 0.4, top]));
    const pairs = edges(block).flatMap((from) => edges(next).map((to) => ({ from, to, far: Math.hypot(to[0] - from[0], to[1] - from[1]) })));
    const { from, to } = pairs.reduce((best, pair) => (pair.far < best.far ? pair : best));
    const line = `M${from.map((n) => n.toFixed(1)).join(' ')}L${to.map((n) => n.toFixed(1)).join(' ')}`;
    s.thing([0, 0], (follow) => `<path class="thread" pathLength="1" d="${line}" ${follow(new Track({ o: 0, line: 0 }).to(at + 0.25, 0.05, { o: 1 }).to(at + 0.25, 0.65, { line: 1 }).to(yes, 0.4, { o: 0 }))}/>`, undefined, 'air', -900 + i);
  });
  s.sign(corner(price!), `${kept.prices} prices`, back + pace + 0.2, yes - 0.1, 'yes');

  // it asks the owner, and waits
  s.sign(above(owner, 64), kept.asked.asks, tells, yes - 0.2, 'why');
  s.sign(above(owner, 64), 'Yes', yes, yes + 1.5, 'yes');

  // and puts it right, once
  flies(question, over(price!), above(second, 30), yes + 0.7, 0.8);
  s.sign(above(second, 44), `$${(kept.order.price.cents / 100).toFixed(2)}`, yes + 1.6, ends, 'yes');
  s.sign(corner(go!), 'Sent', right, ends, 'yes');
  s.thing([0, 0], (follow) => `<g ${follow(flight(over(go!), above(second, 24), right + 0.2, 0.9))}>${PARCEL}</g>`);
  // only this step: the others did not run again
  go!.found.push([right, ends + 0.2]);
  s.sign(above(owner, 64), 'Yes!', again, again + 1.1);
  s.sign(above(owner, 64), 'Done already', again + 1.2, ends, 'yes');

  s.thing(owner, '<text class="who" y="17">You</text>', new Track({ o: 0 }).to(comes, 0.2, { o: 1 }));
  s.thing(first, van(world, ['#e9edf3', '#8d98a8', '#b9c2cf']), undefined, 'stands', 0);
  s.thing(second, van(world, ['#ffd25e', '#c28d10', '#eeb52c']), undefined, 'stands', 0);
  // no price, stuck, the shop asks, sent, done already
  return { s, ends, answers: [asks + 0.9, stuck, tells, right, again + 1.2], asks: { why: back - 0.8, sees: tells, yes, again }, places: Object.fromEntries(Object.entries(blocks).map(([id, { at }]) => [id, at])), owner };
}
