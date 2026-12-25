/**
 * The story at the top of the page of Smallbusiness, told like the film "Your app explains itself" and with its people. First as
 * many shops know it: the shop opens, an order gets stuck, the question goes from desk to desk, a helper chat opens a ticket, and
 * the answer lies in a log. This part is drawn, nobody recorded it. Then the log tears, the web shop goes aside, and behind it is
 * the flow that runs it: the real run in ../stuck.ts.
 */
import { drawing, type Picture } from '../../kit/iso.ts';
import { Track } from '../../kit/track.ts';
import { WORLDS } from '../../worlds.ts';
import type { Told } from '../plan.ts';
import { stuckPicture } from '../stuck.ts';
import { chat } from './chat.ts';
import { desks, slip } from './desks.ts';
import { log } from './log.ts';
import { at, beside, FLOOR, H, moving, TALL, W, WINDOW } from './parts.ts';
import { actor, bubble, type Poses } from './people.ts';
import { room, wall } from './room.ts';
import { order, shopPage } from './web.ts';

/** A picture in the place of the sign ¤ of another one of the same length. Both keep their own moving things. */
function within(outer: Picture, inner: Picture): Picture {
  if (outer.seconds !== inner.seconds) throw new Error(`One part has ${outer.seconds} s, the other ${inner.seconds} s.`);
  return { ...outer, ground: inner.ground, frames: [...outer.frames, ...inner.frames], at: (t, first = 0) => outer.at(t, first).replace('¤', () => inner.at(t, first + outer.frames.length)) };
}

/** When each scene begins, in seconds. */
const OPENS = 0;
const BUYS = 4.4;
const ASKS = 9.2;
const CHATS = 14.4;
const LOGS = 19;
const TEARS = 22.4;
/** When the web shop goes aside, and the flow behind it begins. */
const ASIDE = 23.7;
const OWNER_X = 52;

export function filmPicture(): Told {
  const [taps, paid, stuck] = [BUYS + 1, BUYS + 1.9, BUYS + 2.7];
  const comes = [ASKS + 1.7, ASKS + 2.9, ASKS + 4.1];
  const says = [0.9, 1.7, 2.5, 3.3].map((after) => CHATS + after);
  const start = ASIDE + 0.5;
  const run = stuckPicture({ start, comes: start + 0.9 });

  const outer = drawing(WORLDS.smallbusiness, [W, H], run.picture.seconds, (follow) => {
    const goesLeft = (from: number, track = new Track()) => track.to(from, 0.8, { x: -420 }).to(from + 0.8, 0.05, { o: 0 });
    const comesIn = (from: number) => new Track({ o: 0, x: 380 }).to(from, 0.05, { o: 1 }).to(from + 0.05, 0.85, { x: 0 }, 'out');
    // the room, and in it the shop on the web
    const web = moving(follow(new Track({ o: 0, x: 40, y: 10 }).to(OPENS + 2, 0.6, { o: 1, x: 0, y: 0 }, 'out')), beside(`${shopPage()}${order(follow, { comes: BUYS, taps, paid, stuck })}`));
    const shop = moving(follow(goesLeft(ASKS)), `${room(follow, OPENS + 0.7)}${web}`);
    const line = moving(follow(goesLeft(CHATS, comesIn(ASKS))), `${desks(follow, comes)}${slip(follow, comes, OWNER_X + 34, CHATS - 0.1)}`);
    const help = moving(follow(comesIn(CHATS)), beside(chat(follow, says)));
    const first = moving(follow(new Track({ o: 0 }).to(0, 0.35, { o: 1 }).to(LOGS + 0.95, 0.05, { o: 0 })), `${wall()}${line}${shop}${help}`);

    // behind the log is the web shop, and behind the web shop the flow
    const page = moving(follow(new Track({ o: 0 }).to(TEARS - 0.1, 0.05, { o: 1 }).to(ASIDE, 0.95, { x: -430, r: -4 }, 'in').to(ASIDE + 0.95, 0.05, { o: 0 })), shopPage());
    const dark = log(follow, { comes: LOGS, tears: TEARS, flies: ASIDE + 0.75, from: WINDOW, steps: run.steps, wrote: run.wrote });

    // the owner is in all of it, and at the end stands in the street of the run
    const [ox, oy] = run.owner;
    const stands = new Track({ x: 190, y: FLOOR, s: 1.2 }).to(OPENS + 1.9, 0.7, { x: OWNER_X, s: 1.05 }).to(ASKS, 0.6, { s: 1 }).to(LOGS + 0.25, 0.7, { x: 84, y: FLOOR + 6, s: 1.3 }).to(ASIDE + 0.3, 0.9, { x: ox, y: oy, s: 0.47 }).to(run.ends + 0.3, 0.3, { o: 0 });
    const { why, sees, yes, again } = run.asks;
    const poses: Poses = [[0, 'owner glad'], [0.8, 'owner waves'], [1.05, 'owner waves back'], [1.3, 'owner waves'], [1.55, 'owner waves back'], [1.8, 'owner glad'], [stuck + 0.3, 'owner shrugs'], [ASKS + 0.7, 'owner calls'], [CHATS + 0.5, 'owner wonders'], [says[2]! + 0.4, 'owner shrugs'], [LOGS + 0.3, 'owner wonders'],
      [TEARS + 0.3, 'owner glad'], [why, 'owner shrugs'], [why + 1.9, 'owner wonders'], [sees, 'owner glad'], [yes, 'owner waves'], [yes + 1.4, 'owner glad'], [again, 'owner waves'], [again + 1.2, 'owner glad']];
    const wonders = (from: number, to: number) => at(0, -TALL - 4, moving(follow(new Track({ o: 0, y: 12, s: 0.6 }).to(from, 0.3, { o: 1, y: 0, s: 1 }, 'back').to(to, 0.2, { o: 0 })), bubble('Why?')));
    const owner = moving(follow(stands), moving(follow(new Track({ o: 0 }).to(0, 0.35, { o: 1 })), `${actor(follow, poses)}${wonders(stuck + 0.6, ASKS - 0.2)}${wonders(says[3]! + 0.4, LOGS - 0.2)}${wonders(LOGS + 1.6, TEARS - 0.1)}`));

    const flow = moving(follow(new Track({ o: 0 }).to(TEARS, 0.05, { o: 1 }).to(run.ends + 0.3, 0.3, { o: 0 })), '¤');
    // what goes aside is gone at the edge, and does not pass over the words of the page
    return `${flow}<clipPath id="frame"><rect width="${W}" height="${H}" rx="18"/></clipPath><g clip-path="url(#frame)">${first}${page}${dark}</g>${owner}`;
  });
  return { picture: within(outer, run.picture), still: run.still, turns: [OPENS, BUYS, ASKS, CHATS, LOGS, ASIDE, run.turns[2]!], answers: run.answers };
}
