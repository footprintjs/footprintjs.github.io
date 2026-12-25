/**
 * The story at the top of the page of Smallbusiness, told like the film "Your app explains itself" and with its people. First as
 * most shops know it: an order gets stuck, the question goes from desk to desk, and the answer lies in a log. This part is drawn,
 * nobody recorded it. Then the lines of the log go to their steps, and the shop itself walks back: the real run in stuck.ts.
 */
import { readFileSync } from 'node:fs';
import { drawing, type Picture } from '../kit/iso.ts';
import { Track } from '../kit/track.ts';
import { WORLDS } from '../worlds.ts';
import type { Told } from './plan.ts';
import { stuckPicture } from './stuck.ts';

const { people } = JSON.parse(readFileSync(new URL('cast/cast.json', import.meta.url), 'utf8')) as { readonly people: Readonly<Record<string, string>> };
const world = WORLDS.smallbusiness;
const [W, H] = [400, 300];
/** Where the people stand, and how far their heads are above it when they are as large as in cast.json. */
const [FLOOR, TALL] = [278, 135];

type Moves = Parameters<Parameters<typeof drawing>[3]>[0];
const CANDLES = ['#ff7a59', '#9b87f5', '#22b39c', '#ffc83a', '#ff7a59'];
const candle = (x: number, y: number, fill: string, large = 1) => `<g transform="translate(${x} ${y}) scale(${large})"><rect x="-5.500" y="-19" width="11" height="19" rx="2" fill="${fill}"/><path d="M0 -19v-3" stroke="#5b4a33" stroke-width="1.300"/><path d="M0 -32q4.500 5.500 0 10q-4.500 -4.500 0 -10Z" fill="#ff9d1f"/></g>`;
const box = (x: number, y: number, w: number, h: number, fill: string, round = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}"${round ? ` rx="${round}"` : ''} fill="${fill}"/>`;
const words = (x: number, y: number, text: string, kind = '') => `<text class="told${kind ? ` ${kind}` : ''}" x="${x}" y="${y}">${text}</text>`;
/** A name on a small white plate. */
const plate = (y: number, text: string) => { const wide = text.length * 7 + 18; return `${box(-wide / 2, y - 11, wide, 21, '#fff', 10.5)}${words(0, y + 4, text)}`; };
const bubble = (text: string) => { const wide = text.length * 7.300 + 18; return `<g class="sign why"><path d="M0 0V-20"/><rect x="${-wide / 2}" y="-42" width="${wide}" height="23" rx="6"/><text y="-26.300">${text}</text></g>`; };

/** Somebody of the film, who changes from one pose to the next. */
function actor(follow: Moves, poses: readonly (readonly [at: number, pose: string])[]): string {
  // each pose is in the page once, however often somebody takes it
  return [...new Set(poses.map(([, pose]) => pose))].map((pose) => {
    if (!people[pose]) throw new Error(`Nobody in cast.json ${pose}.`);
    const seen = new Track({ o: poses[0]![1] === pose ? 1 : 0 });
    poses.forEach(([at, taken], i) => {
      if (taken !== pose) return;
      const next = poses[i + 1]?.[0];
      if (i) seen.to(at, 0.08, { o: 1 });
      if (next !== undefined) seen.to(next + 0.06, 0.08, { o: 0 });
    });
    return `<g ${follow(seen)}>${people[pose]}</g>`;
  }).join('');
}

/** The room of the shop: a door with its sign, a window, a shelf with candles, and the orders of the day. */
function room(follow: Moves, stuck: number): string {
  const turns = (from: number, to: number) => new Track({ o: from, sy: 1 }).to(0.7, 0.14, { sy: 0.05 }, 'in').to(0.84, 0.01, { o: to }).to(0.85, 0.3, { sy: 1 }, 'back');
  const sign = (text: string, fill: string, track: Track) => `<g ${follow(track)}>${box(-30, 0, 60, 21, fill, 4)}<text class="told light" y="14.800">${text}</text></g>`;
  const door = `${box(18, 62, 88, 202, '#fff', 3)}${box(25, 69, 74, 195, '#1f5a33')}${box(33, 78, 58, 88, '#bfe6f5', 3)}<path d="M33 150q20 -14 58 -4v17q0 3 -3 3H36q-3 0 -3 -3Z" fill="#8fcf8a"/>${box(35, 182, 54, 66, '#1a4c2b', 3)}<circle cx="90" cy="176" r="3" fill="#ffc83a"/>`
    + `<g transform="translate(62 106)"><path d="M-22 1L0 -16L22 1" fill="none" stroke="#4b5a50" stroke-width="1.500"/>${sign('CLOSED', '#8b9189', turns(1, 0))}${sign('OPEN', '#1f8a5b', turns(0, 1))}</g>`;
  const window = `${box(196, 22, 62, 54, '#fff', 3)}${box(201, 27, 52, 44, '#bfe6f5')}<circle cx="240" cy="39" r="6.500" fill="#ffe9a8"/><path d="M201 62q18 -12 52 -2v11H201Z" fill="#8fcf8a"/><path d="M227 27V71M201 48H253" stroke="#fff" stroke-width="3"/>`;
  const shelf = `${box(288, 78, 98, 6, '#b5814f', 2)}${CANDLES.map((fill, i) => candle(302 + i * 18, 78, fill)).join('')}`;
  // three orders come in; the last one does not go out
  const rows = [['#9b87f5', 'sent', 1.9], ['#ff7a59', 'sent', 2.5], ['#22b39c', 'stuck', stuck]] as const;
  const list = rows.map(([fill, ends, at], i) => {
    const y = 136 + i * 34;
    const bad = ends === 'stuck';
    const pill = `<g transform="translate(352 ${y + 14})"><g ${follow(new Track({ o: 0, s: 0.4 }).to(at + 0.35, 0.3, { o: 1, s: 1 }, 'back'))}>${box(-25, -10.500, 50, 21, bad ? '#d8402f' : '#1f8a5b', 10.5)}<text class="told light" y="4">${ends}</text></g></g>`;
    const shakes = new Track({ o: 0, y: -10 }).to(at, 0.3, { o: 1, y: 0 }, 'out');
    if (bad) for (const [k, x] of [4, -4, 3, -2, 0].entries()) shakes.to(at + 0.45 + k * 0.07, 0.07, { x });
    return `<g ${follow(shakes)}>${box(226, y, 156, 28, bad ? '#fde3dc' : '#eef6e9', 7)}${candle(242, y + 23, fill, 0.62)}${box(256, y + 9, 54, 4, '#a9bca6', 2)}${box(256, y + 16, 38, 4, '#c6d4c3', 2)}${pill}</g>`;
  }).join('');
  const orders = `<g ${follow(new Track({ o: 0, y: 16 }).to(1.3, 0.4, { o: 1, y: 0 }, 'out'))}><rect x="216" y="104" width="176" height="142" rx="12" fill="#fff" stroke="#1f5429" stroke-opacity=".18" stroke-width="1.500"/><text class="told first" x="228" y="125">Orders today</text>${list}</g>`;
  return door + window + shelf + orders;
}

/** The desks where the question goes, one after the other, and the calendar above them. */
const DESKS = [{ who: 'support', name: 'Support', x: 150 }, { who: 'agent', name: 'Level 2', x: 248 }, { who: 'developer', name: 'Developer', x: 346 }] as const;
const OWNER_X = 50;
function desks(follow: Moves, comes: readonly number[]): string {
  const line = DESKS.map(({ who, name, x }, i) => {
    const got = comes[i]!;
    const wonders = who === 'developer' ? 'wonders' : 'shrugs';
    const poses: [number, string][] = [[0, `${who} listens`], [got + 0.05, `${who} ${wonders}`]];
    if (comes[i + 1]) poses.push([comes[i + 1]! - 0.5, `${who} listens`]);
    return `<g transform="translate(${x} ${FLOOR})">${actor(follow, poses)}${plate(-TALL - 16, name)}</g>`;
  }).join('');
  const days = [0, ...comes.slice(1)].map((at, i, all) => {
    const page = new Track({ o: i ? 0 : 1, sy: 1 });
    if (i) page.to(at - 0.3, 0.01, { o: 1, sy: 0.1 }).to(at - 0.29, 0.3, { sy: 1 }, 'back');
    if (all[i + 1]) page.to(all[i + 1]! - 0.2, 0.05, { o: 0 });
    return `<g ${follow(page)}><text class="told" y="-3">Day</text><text class="told large" y="22">${i + 1}</text></g>`;
  }).join('');
  return `${line}<g transform="translate(200 62)"><rect x="-30" y="-34" width="60" height="68" rx="8" fill="#fff" stroke="#1f5429" stroke-opacity=".2" stroke-width="1.500"/><path d="M-30 -18v-8q0 -8 8 -8h44q8 0 8 8v8Z" fill="#d8402f"/><path d="M-15 -39v10M15 -39v10" stroke="#7a2318" stroke-width="3.500" stroke-linecap="round"/>${days}</g>`;
}

/** The rows of the log: at which step each line belongs, what can be read in it, and where it begins and ends. */
const LOG: readonly (readonly [step: string, says: boolean, row: number, from: number, wide: number])[] = [
  ['order', false, 0, 20, 96], ['paid', false, 0, 128, 150], ['price', false, 0, 290, 84], ['price', false, 1, 20, 150], ['order', true, 1, 182, 62], ['can-go', false, 1, 256, 118],
  ['can-go', false, 2, 20, 74], ['price', false, 2, 106, 130], ['paid', false, 2, 248, 126], ['order', false, 3, 168, 90], ['paid', true, 3, 270, 54], ['price', false, 3, 336, 40],
  ['paid', false, 4, 168, 60], ['can-go', false, 4, 240, 134], ['price', true, 5, 168, 88], ['order', false, 5, 268, 106], ['can-go', false, 6, 168, 112], ['paid', false, 6, 292, 82],
  ['order', false, 7, 168, 70], ['can-go', true, 7, 250, 64], ['price', false, 7, 326, 48], ['price', false, 8, 168, 126], ['paid', false, 8, 306, 68],
];

/** A picture in the place of the sign ¤ of another one of the same length. Both keep their own moving things. */
function within(outer: Picture, inner: Picture): Picture {
  if (outer.seconds !== inner.seconds) throw new Error(`One part has ${outer.seconds} s, the other ${inner.seconds} s.`);
  return { ...outer, ground: inner.ground, frames: [...outer.frames, ...inner.frames], at: (t, first = 0) => outer.at(t, first).replace('¤', () => inner.at(t, first + outer.frames.length)) };
}

export function filmPicture(): Told {
  const stuck = 3.1;
  const goes = 4.9;
  const comes = [6.7, 8, 9.300];
  const dark = 10.2;
  const start = 13;
  const run = stuckPicture({ start, comes: start + 0.8 });
  const { seconds } = run.picture;

  const outer = drawing(world, [W, H], seconds, (follow) => {
    // the wall and the floor, as the page opens and until the log takes over
    const wall = `${box(0, 0, W, H, '#e2f1d6', 18)}${box(0, 222, W, 42, '#cfe4be')}<path d="M0 222H${W}" stroke="#b7d2a4" stroke-width="2"/><path d="M0 264H${W}V282Q${W} 300 ${W - 18} 300H18Q0 300 0 282Z" fill="#c39461"/><path d="M0 264H${W}M60 264L42 300M150 264L140 300M250 264L260 300M340 264L358 300" stroke="#a87a49" stroke-width="1.500"/>`;
    const furniture = `<g ${follow(new Track().to(goes, 0.8, { x: -420 }).to(goes + 0.8, 0.05, { o: 0 }))}>${room(follow, stuck)}</g>`;
    const line = `<g ${follow(new Track({ o: 0, x: 380 }).to(goes, 0.05, { o: 1 }).to(goes + 0.05, 0.85, { x: 0 }, 'out'))}>${desks(follow, comes)}</g>`;
    // the picture of the developer's screen grows until it is all there is
    const night = `<g ${follow(new Track({ o: 0, x: 292, y: 20, s: 0.25 }).to(dark, 0.25, { o: 1 }).to(dark + 0.35, 0.7, { x: 0, y: 0, s: 1 }).to(start - 0.1, 0.5, { o: 0 }))}>${box(0, 0, W, H, '#04130a', 18)}<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="17" fill="none" stroke="#2f7a3b" stroke-width="2"/></g>`;
    const first = new Track({ o: 0 }).to(0, 0.35, { o: 1 }).to(dark + 1.05, 0.05, { o: 0 });

    const log = LOG.map(([step, says, row, from, wide], i) => {
      const [x, y] = [from + wide / 2, 30 + row * 29];
      const [tx, ty] = run.steps[step]!;
      const flies = start - 0.2 + ['order', 'paid', 'price', 'can-go'].indexOf(step) * 0.14 + (i % 3) * 0.05;
      const track = new Track({ o: 0, x, y: y + 12 }).to(dark + 0.95 + row * 0.07, 0.25, { o: 1, y }, 'out').to(flies, 0.6, { x: tx, y: ty, s: 0.55 }).to(flies + 0.55, 0.15, { o: 0 });
      const bad = i % 5 === 2;
      return `<g ${follow(track)}>${says ? `${box(-wide / 2, -11, wide, 22, '#d9f7e6', 4)}<text class="told mono" y="4">${run.wrote[step]}</text>` : box(-wide / 2, -3, wide, 6, bad ? '#8f3a2c' : '#25603a', 3)}</g>`;
    }).join('');

    // the owner is in all of it, and at the end stands in the street of the run
    const [ox, oy] = run.owner;
    const moves = new Track({ x: 160, y: FLOOR, s: 1.22 }).to(goes, 0.8, { x: OWNER_X, s: 1 }).to(dark + 0.35, 0.7, { x: 84, y: FLOOR + 6, s: 1.3 }).to(start, 0.9, { x: ox, y: oy, s: 0.47 }).to(run.ends + 0.3, 0.3, { o: 0 });
    const poses = [[0, 'owner glad'], [1, 'owner waves'], [1.25, 'owner waves back'], [1.5, 'owner waves'], [1.75, 'owner waves back'], [2, 'owner waves'], [2.3, 'owner glad'], [stuck + 0.5, 'owner shrugs'], [goes + 0.7, 'owner calls'], [dark + 0.4, 'owner wonders'],
      [start + 1.2, 'owner glad'], [run.asks.why, 'owner shrugs'], [run.asks.why + 1.9, 'owner wonders'], [run.asks.sees, 'owner glad'], [run.asks.yes, 'owner waves'], [run.asks.yes + 1.4, 'owner glad'], [run.asks.again, 'owner waves'], [run.asks.again + 1.2, 'owner glad']] as const;
    const asks = (at: number, to: number, y: number, x = 0) => `<g transform="translate(${x} ${y})"><g ${follow(new Track({ o: 0, y: 12, s: 0.6 }).to(at, 0.3, { o: 1, y: 0, s: 1 }, 'back').to(to, 0.2, { o: 0 }))}>${bubble('Why?')}</g></g>`;
    const owner = `<g ${follow(moves)}><g ${follow(new Track({ o: 0 }).to(0, 0.35, { o: 1 }))}>${actor(follow, poses)}${asks(stuck + 0.8, goes - 0.1, -TALL - 4)}${asks(dark + 1.7, start - 0.1, -TALL - 4)}</g></g>`;

    // the question on its slip, from hand to hand
    const slip = new Track({ o: 0, x: OWNER_X + 34, y: 206, r: -8, s: 0.5 }).to(comes[0]! - 0.85, 0.25, { o: 1, s: 1 }, 'back');
    DESKS.forEach(({ x }, i) => {
      const at = comes[i]! - 0.55;
      const here = i ? DESKS[i - 1]!.x : OWNER_X + 34;
      slip.to(at, 0.28, { x: (here + x) / 2, y: 128, r: 10 }, 'out').to(at + 0.28, 0.28, { x, y: 208, r: -6 }, 'in');
    });
    slip.to(dark + 0.4, 0.3, { o: 0 });
    const question = `<g ${follow(slip)}><rect x="-25" y="-14" width="50" height="28" rx="5" fill="#ffc83a" stroke="#b98408" stroke-width="1.200"/><text class="told" y="4.500">Why?</text></g>`;

    return `<g ${follow(new Track({ o: 0 }).to(start - 0.3, 0.05, { o: 1 }).to(run.ends + 0.3, 0.3, { o: 0 }))}>¤</g><g ${follow(first)}>${wall}${line}${furniture}${question}</g>${night}${log}${owner}`;
  });
  return { picture: within(outer, run.picture), still: run.still, turns: [0, goes, run.turns[0]!, run.turns[2]!] };
}
