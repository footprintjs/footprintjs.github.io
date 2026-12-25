/**
 * The picture of Smallbusiness: a dress comes back to a small shop. The rules are checked, the owner says yes, the bank does
 * not answer, and a second press asks the bank before it pays. What happens and in which order comes from ../../record/business.
 */
import { readFileSync } from 'node:fs';
import { Scene, seen, stay, type At, type Block } from '../kit/iso.ts';
import { CUSTOMER, OWNER, person } from '../kit/person.ts';
import { Track } from '../kit/track.ts';
import { WORLDS } from '../worlds.ts';
import { box, leftSide, painted, rightSide } from './parts.ts';
import type { Told } from './plan.ts';

interface Step { readonly who: string; readonly state?: string; readonly refused?: { readonly code: string }; readonly toldTheBankToPay: number; readonly askedTheBank: number }
const kept = JSON.parse(readFileSync(new URL('../../record/business/shop.json', import.meta.url), 'utf8')) as {
  readonly order: { readonly daysSinceDelivery: number; readonly price: number }; readonly policy: { readonly returnWindowDays: number }; readonly told: readonly Step[]; readonly bank: { readonly toldToPay: number };
};
const HAPPENED = 'customer REQUESTED,customer AFTERSALES_UNAUTHORIZED,owner AFTERSALES_INELIGIBLE,owner APPROVED,owner RETURN_RECEIVED,owner REFUND_UNKNOWN,owner REFUNDED';

const world = WORLDS.smallbusiness;
const WALL = painted(world, ['#fff8ea', '#d9c6a5', '#f3e5c8', '#fff']);
const STONE = painted(world, ['#eef3fb', '#aab9cf', '#d3deed', '#fff']);

/** The shop: a door, two windows, a striped sun roof, and its name. */
function shop(): string {
  const [w, d, h] = [96, 74, 44];
  const stripes = (wide: number) => Array.from({ length: Math.round(wide / 12) }, (_, i) => `<path d="M${i * 12} -36h12v13q-6 5 -12 0Z" fill="${i % 2 ? '#fff' : '#e2574c'}"/>`).join('');
  return box([0, 0], { w, d, h }, WALL)
    + leftSide([0, 0], w, d, `<rect x="10" y="-26" width="44" height="17" rx="2" fill="#bfe8f2"/><path d="M64 0V-24Q64 -27 67 -27H81Q84 -27 84 -24V0Z" fill="#7a4a2c"/><circle cx="80" cy="-12" r="1.6" fill="#ffc83a"/>${stripes(96)}`)
    + rightSide([0, 0], w, d, `<rect x="16" y="-26" width="42" height="17" rx="2" fill="#d6f3f9"/>${stripes(72)}`)
    + box([0, d / 2 - 6, h], { w: 78, d: 6, h: 17 }, painted(world, ['#2f7a3b', '#1f5429', '#34783c', '#c9f5c4']))
    + leftSide([0, d / 2 - 6, h], 78, 6, '<text class="board" x="39" y="-4.500">YOUR SHOP</text>');
}

/** The bank: steps, columns and a roof. */
function bank(): string {
  const [w, d, h] = [86, 66, 40];
  const columns = (wide: number, many: number) => Array.from({ length: many }, (_, i) => `<rect x="${(5 + (i * (wide - 17)) / (many - 1)).toFixed(1)}" y="${-h}" width="7" height="${h}" rx="2" fill="#fff"/>`).join('');
  return box([0, 0], { w: 100, d: 80, h: 6 }, STONE) + box([0, 0, 6], { w, d, h }, STONE)
    + leftSide([0, 0, 6], w, d, `<rect x="33" y="-26" width="20" height="26" fill="#4d5f86"/>${columns(w, 4)}`)
    + rightSide([0, 0, 6], w, d, columns(d, 3))
    + box([0, 0, 6 + h], { w: 100, d: 80, h: 15 }, STONE)
    + leftSide([0, 0, 6 + h], 100, 80, '<text class="board dark" x="50" y="-3.500">BANK</text>');
}

/** A small thing that goes from one place to another in a bow, and is gone there. */
const flight = (a: At, b: At, at: number, long: number, { part = 1, goes = 0.15 }: { part?: number; goes?: number } = {}): Track => {
  const [[ax, ay], [bx, by]] = [seen(a), seen(b)];
  const [x, y] = [ax + (bx - ax) * part, ay + (by - ay) * part];
  const half = (long - 0.2) / 2;
  return new Track({ o: 0, x: ax, y: ay, s: 0.6 }).to(at, 0.2, { o: 1, s: 1 }).to(at + 0.2, half, { x: (ax + x) / 2, y: Math.min(ay, y) - 18 }, 'out').to(at + 0.2 + half, half, { x, y }, 'in').to(at + long, goes, { o: 0, s: 0.7 });
};

/** The footprints stay until the end, and only the whole story tells when that is. So it is told twice. */
export function shopPicture(): Told {
  const { ends } = tell(Infinity);
  const { s, turns } = tell(ends);
  return { picture: s.done(0.5, ends + 0.7), still: ends - 0.3, turns };
}

function tell(until: number): { readonly s: Scene; readonly ends: number; readonly turns: readonly number[] } {
  const { order, policy, told, bank: did } = kept;
  if (told.map(({ who, state, refused }) => `${who} ${state ?? refused!.code}`).join() !== HAPPENED) throw new Error('The run is no longer the one that the picture shows.');
  const money = `$${order.price / 100}`;
  const s = new Scene(world, [400, 340], { letters: 1.1 });
  const size = { w: 98, d: 60, letters: 1.02 };
  const spots: Readonly<Record<string, At>> = { rules: [-28, 148], yes: [90, 148], back: [90, 30], pay: [208, 30] };
  s.way([[[-28, 226], spots.rules!, spots.yes!, spots.back!, spots.pay!]]);
  const rules = s.block(spots.rules!, 'Rules', { ...size, back: 17 });
  const yes = s.block(spots.yes!, 'Your yes', { ...size, back: -15 });
  const back = s.block(spots.back!, 'Dress is back', { ...size, back: 17 });
  const pay = s.block(spots.pay!, 'Pay back', { ...size, back: -15 });
  const [store, vault]: [At, At] = [[-112, 4], [10, -118]];
  s.thing(store, shop(), undefined, 'stands', 0);
  s.thing(vault, bank(), undefined, 'stands', 0);
  s.room(store, { w: 96, d: 74, h: 66 });
  s.room(vault, { w: 100, d: 80, h: 61 });

  // who is there
  const [stands, asks]: [At, At] = [[-6, 36], [44, 222]];
  const above = ([x, y]: At, z = 40): At => [x, y, z];
  const corner = ({ at: [x, y], w, d, top }: Block): At => [x - w * 0.3, y - d * 0.35, top];

  // the rules are checked, and then it waits
  const wants = 0.5;
  const came = s.walk([[-28, 226], stay(rules, 0.9)], wants + 0.9, { speed: 130, until });
  const waits = came[1]! + 1.1;
  s.sign(above(asks), 'May I send it back?', wants, wants + 2.1);
  s.sign(corner(rules), `${order.daysSinceDelivery} of ${policy.returnWindowDays} days`, came[1]! + 0.1, waits + 1.6, 'yes');
  s.sign(corner(yes), 'waits', waits + 0.1, waits + 4.7, 'why');

  // only the owner can say yes
  const tries = waits + 1.9;
  s.sign(above(asks), 'I say yes!', tries, tries + 1.5);
  s.sign(above(asks), 'Not yours to say', tries + 1.6, tries + 3, 'no');
  const agrees = tries + 2.9;
  s.sign(above(stands), 'Yes', agrees, agrees + 1.6, 'yes');
  const on = s.walk([rules, stay(yes, 0.5)], agrees + 0.3, { speed: 150, until });

  // the dress comes back, the money goes, and the answer gets lost
  const sends = on[1]! + 0.5;
  const dress = '<g transform="translate(0 -8)"><path d="M-13 -5L0 1.500V15L-13 8.500Z" fill="#c98f55"/><path d="M13 -5L0 1.500V15L13 8.500Z" fill="#e2b07a"/><path d="M-13 -5L0 -11.500L13 -5L0 1.500Z" fill="#ffdfb8"/><path d="M-6.500 -8.200L6.500 -1.800V3" fill="none" stroke="#e2574c" stroke-width="2.400"/></g>';
  const landed: At = [back.at[0] + 14, back.at[1] + 8, back.top];
  s.thing([0, 0], (follow) => `<g ${follow(flight(above(asks, 14), landed, sends, 1.1, { goes: 0.4 }))}>${dress}</g>`);
  const off = s.walk([yes, stay(back, 0.8), stay(pay, 0.8)], sends + 0.5, { speed: 140, until });
  s.sign(corner(back), 'All fine', off[1]! + 0.1, off[1]! + 1.6, 'yes');
  const pays = off[2]! + 0.3;
  const door: At = [vault[0] + 10, vault[1] + 40, 30];
  const coin = `<circle r="11" fill="#c28d10"/><circle cy="-2" r="11" fill="#ffd25e"/><text class="coin" y="2.500">$</text>`;
  s.thing([0, 0], (follow) => `<g ${follow(flight([pay.at[0], pay.at[1], pay.top + 12], door, pays, 1))}>${coin}</g>`);
  const lost = pays + 1.5;
  const note = '<rect x="-12" y="-8" width="24" height="16" rx="2" fill="#fffaf0"/><path d="M-12 -7L0 2L12 -7" fill="none" stroke="#8d9ac0" stroke-width="1.8"/>';
  s.thing([0, 0], (follow) => `<g ${follow(flight(door, [pay.at[0], pay.at[1], pay.top + 12], lost, 0.8, { part: 0.5, goes: 0.5 }))}>${note}</g>`);
  s.sign(above(vault, 64), 'no answer', lost + 0.6, lost + 2.9, 'no');
  s.sign(corner(pay), 'unknown', lost + 1.1, lost + 5.7, 'no');

  // the second press asks before it pays
  const again = lost + 3;
  const money2 = again + 0.8;
  s.sign(above(stands), 'Pay back!', again, again + 1.5);
  s.thing([0, 0], (follow) => `<g ${follow(flight([pay.at[0], pay.at[1], pay.top + 12], door, money2, 0.9))}><circle r="12" fill="#ffc83a"/><text class="coin" y="5">?</text></g>`);
  const ends = money2 + 5;
  s.sign(above(vault, 64), `Paid already, ${money}`, money2 + 1, ends, 'yes');
  s.thing([0, 0], (follow) => `<g ${follow(flight(door, [pay.at[0], pay.at[1], pay.top + 12], money2 + 1.3, 0.9))}>${note}</g>`);
  const done = money2 + 2.3;
  [rules, yes, back, pay].forEach((block) => block.found.push([done, ends + 0.2]));
  s.sign(corner(pay), 'Refunded', done, ends, 'yes');
  if (did.toldToPay !== 1) throw new Error('The bank was told to pay more than once.');

  // the arm of each goes up when they speak
  const arm = (...times: readonly (readonly [number, number])[]) => { const track = new Track({ r: 0 }); for (const [from, to] of times) track.to(from, 0.3, { r: -120 }, 'back').to(to, 0.3, { r: 0 }); return track; };
  for (const [at, name] of [[stands, 'You'], [asks, 'Customer']] as const) s.thing(at, `<text class="who" y="17">${name}</text>`);
  s.thing(stands, (follow) => person({ ...OWNER, arm: follow(arm([agrees, agrees + 1.5], [again, again + 1.4])) }), undefined, 'stands', 6);
  s.thing(asks, (follow) => person({ ...CUSTOMER, arm: follow(arm([wants, wants + 1.8], [tries, tries + 1.4])) }), undefined, 'stands', 6);
  return { s, ends, turns: [0, waits, sends, again] };
}
