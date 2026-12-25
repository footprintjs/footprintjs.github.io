/**
 * The picture of Blueprint: a plan with four parts, three houses that are built from it, the word each of them has for the
 * same thing, and one change in the plan that all three get. Parts, houses and words come from ../../record/business.
 */
import { readFileSync } from 'node:fs';
import { flat, Scene, seen, under, type At, type Block, type Picture } from '../kit/iso.ts';
import { Track } from '../kit/track.ts';
import { CUSTOMER, person, SECOND } from '../kit/person.ts';
import { WORLDS } from '../worlds.ts';
import { flight } from './street.ts';
import { painted, leftSide, rightSide, roof } from './parts.ts';

interface Kind { readonly type: string; readonly name: string; readonly gets: readonly string[]; readonly saysVisit: string }
const kept = JSON.parse(readFileSync(new URL('../../record/business/plan.json', import.meta.url), 'utf8')) as { readonly first: readonly Kind[]; readonly changed: readonly Kind[]; readonly asked: readonly Ask[] };

interface Ask { readonly unitId: string; readonly userId: string; readonly errorCode?: string; readonly status: string }

export interface Told {
  readonly picture: Picture;
  readonly still: number;
  /** When each of its parts begins. */
  readonly turns: readonly number[];
  /** When each answer of the library comes, in the order of the record. */
  readonly answers: readonly number[];
}

const PAINTS: Readonly<Record<string, readonly [string, string, string, string]>> = {
  people: ['#fff4ea', '#d3c0a8', '#efe0cb', '#fff'],
  visits: ['#7fe3f0', '#2a93a5', '#49bccd', '#d6faff'],
  grades: ['#a2f5c8', '#2f9e64', '#52cd8c', '#e0ffee'],
  fees: ['#ffd25e', '#c28d10', '#eeb52c', '#fff0b8'],
  reminders: ['#ffa3c5', '#c04a7c', '#ec76a4', '#ffdcea'],
};
/** What is drawn on the paper: a frame and the lines of a plan. */
const LINES = '<g class="planned"><rect x="-116" y="-57" width="232" height="114" rx="4"/><path d="M-116 -19H116M-116 19H116M-78 -57V57M-39 -57V57M0 -57V57M39 -57V57M78 -57V57"/></g>';
const NAMES: Readonly<Record<string, string>> = { people: 'People', visits: 'Visits', grades: 'Grades', fees: 'Fees', reminders: 'Reminders' };
const HOUSES: Readonly<Record<string, readonly [At, readonly [string, string]]>> = {
  school: [[-52, 128], ['#8f2f2a', '#c4483f']],
  dance: [[74, 74], ['#5b2fb0', '#8156dc']],
  clinic: [[128, -52], ['#2a5f8f', '#3f86c4']],
};
/** What the picture shows of the four asks, one after the other. */
const ASKED = 'school teacher success,school visitor ACTION_FORBIDDEN,school teacher ACTION_INPUT_INVALID,clinic teacher ACTION_MODULE_DISABLED';
const [WIDE, HIGH, FLOOR] = [58, 20, 6];

export function planPicture(): Told {
  const { first, changed, asked } = kept;
  if (asked.map(({ unitId, userId, status, errorCode }) => `${unitId} ${userId} ${errorCode ?? status}`).join() !== ASKED) throw new Error('The run has other asks than the picture.');
  if (first.map(({ type }) => type).join() !== Object.keys(HOUSES).join()) throw new Error('The run has other houses than the picture.');
  const s = new Scene(WORLDS.blueprint, [400, 340], { letters: 1.1 });

  // the paper with the parts
  const paper: At = [-92, -92];
  const sheet = s.block(paper, '', { w: 246, d: 128, h: 4, world: painted(WORLDS.blueprint, ['#2467d6', '#123a82', '#1a4fa8', '#fff']) });
  const drops = sheet.drops(0.1, 0.5, 40);
  s.thing([paper[0], paper[1], sheet.top], (follow) => `<g ${follow(drops)}>${flat([0, 0], LINES)}</g>`, undefined, 'stands', 1);
  const spots: Readonly<Record<string, At>> = { people: [-78, -30], visits: [0, -30], grades: [78, -30], fees: [-78, 30], reminders: [0, 30] };
  const from = (id: string): At => [paper[0] + spots[id]![0], paper[1] + spots[id]![1], sheet.top];
  const part = (id: string, at: number): Block => {
    const block = s.block(from(id), NAMES[id]!, { w: 70, d: 46, h: 10, back: 0, over: 130, letters: 1.05, kind: 'part', world: painted(WORLDS.blueprint, PAINTS[id]!) });
    block.drops(at, 0.45, 40);
    return block;
  };
  const parts = Object.fromEntries(['people', 'visits', 'grades', 'fees'].map((id, i) => [id, part(id, 0.6 + i * 0.35)]));

  // each house gets its own parts, one above the other
  const builds = 3;
  const speaks = builds + 4.1;
  const changes = speaks + 2.7;
  const lands = changes + 1.6;
  const acts = lands + 3.3;
  // each ask: the moment somebody asks. The answer comes a second later.
  const asks = [0, 1, 2, 3].map((i) => acts + 0.7 + i * 2.9);
  const ANSWERS = 1.1;
  const ends = asks[3]! + 4.6;
  /** The storey of the school that has the grades. */
  let written: Block | undefined;
  parts.reminders = part('reminders', changes + 0.1);
  for (const [i, { type, name, gets, saysVisit }] of first.entries()) {
    const [at, colours] = HOUSES[type]!;
    const [x, y] = at;
    s.block(at, name, { w: 92, d: 92, h: FLOOR, back: -39, letters: 0.88 }).drops(builds - 0.4 + i * 0.12, 0.45, 26);
    const added = changed[i]!.gets.filter((id) => !gets.includes(id));
    if (changed[i]!.type !== type || added.join() !== 'reminders') throw new Error(`The change did not add reminders to ${type}.`);
    const storeys = [...gets, ...added];
    const top = new Track({ o: 0, y: -16 });
    storeys.forEach((id, level) => {
      const place: At = [x, y, FLOOR + level * HIGH];
      const at0 = level < gets.length ? builds + 0.2 + level * 0.85 + i * 0.2 : lands + i * 0.18;
      const [a, b] = [seen(from(id)), seen(place)];
      const flies = new Track({ o: 0, x: a[0] - b[0], y: a[1] - b[1] - 6, s: 0.6 }).to(at0, 0.12, { o: 1 }).to(at0, 0.75, { x: 0, y: 0, s: 1 }, 'soft');
      const block = s.block(place, '', { w: WIDE, d: WIDE, h: HIGH, over: 40 + level * 2, world: painted(WORLDS.blueprint, PAINTS[id]!) });
      if (type === 'school' && id === 'grades') written = block;
      block.moves = flies;
      block.shadow = new Track({ o: 0 }).to(at0 + 0.6, 0.2, { o: level ? 0 : 1 });
      parts[id]!.works.push([at0, at0 + 0.35]);
      const glass = '<rect x="9" y="-13" width="12" height="9" rx="1.5"/><rect x="26" y="-13" width="12" height="9" rx="1.5"/><rect x="43" y="-13" width="9" height="9" rx="1.5"/>';
      const door = '<path d="M22 0V-12Q22 -14 24 -14H34Q36 -14 36 -12V0Z"/>';
      s.thing([0, 0], (follow) => `<g transform="translate(${b[0].toFixed(1)} ${b[1].toFixed(1)})"><g ${follow(flies)}><g class="glass">${leftSide([0, 0], WIDE, WIDE, level ? glass : door)}${rightSide([0, 0], WIDE, WIDE, glass)}</g></g></g>`, undefined, 'stands', x + y + 41 + level * 2);
      if (level < gets.length) top.to(at0 + 0.75, 0.01, { y: -level * HIGH });
      else top.to(at0 + 0.35, 0.4, { y: -level * HIGH }, 'back');
      if (level === gets.length - 1) top.to(at0 + 0.8, 0.3, { o: 1 });
    });
    s.thing([x, y, FLOOR + HIGH], (follow) => `<g ${follow(top)}>${roof(WIDE + 5, 34, colours)}</g>`, undefined, 'stands', 60);
    s.sign([x, y, FLOOR + (storeys.length - 1) * HIGH + 26], saysVisit, speaks + i * 0.45, changes - 0.1, i === 1 ? 'why' : 'paper');
    s.sign([x, y, FLOOR + storeys.length * HIGH + 26], '+ Reminders', lands + 0.9 + i * 0.18, acts, 'yes');
  }

  // the teacher asks at the school, a visitor asks there, and the teacher asks at the clinic
  const [desk, door, away]: At[] = [under(-196, 126), under(-120, 126), under(140, 126)];
  for (const at of [desk!, door!, away!]) s.room(at, { w: 34, d: 34, h: 10 });
  const arm = (...times: readonly number[]) => { const track = new Track({ r: 0 }); for (const at of times) track.to(at, 0.3, { r: -110 }, 'back').to(at + 1.2, 0.3, { r: 0 }); return track; };
  const goes = seen(away!)[0] - seen(desk!)[0];
  const walks = new Track({ o: 0 }).to(acts, 0.3, { o: 1 }).to(asks[2]! + 1.9, 0.9, { x: goes });
  s.thing(desk!, (follow) => `${person({ ...SECOND, arm: follow(arm(asks[0]!, asks[2]!, asks[3]!)) })}<text class="who" y="18">Teacher</text>`, walks, 'stands', 500);
  s.thing(door!, (follow) => `${person({ ...CUSTOMER, arm: follow(arm(asks[1]!)) })}<text class="who" y="18">Visitor</text>`, new Track({ o: 0 }).to(asks[1]! - 0.5, 0.3, { o: 1 }).to(asks[2]! - 0.3, 0.3, { o: 0 }), 'stands', 500);
  const sheetOf = (text: string) => `<g class="sign paper"><rect x="-39" y="-13" width="78" height="26" rx="4"/><text y="4.500">${text}</text></g>`;
  const roofOf = (type: string): At => { const [[x, y]] = HOUSES[type]!; return [x, y, FLOOR + 4 * HIGH + 26]; };
  const wallOf = (type: string): At => { const [[x, y]] = HOUSES[type]!; return [x, y, FLOOR + 2.5 * HIGH]; };
  const above = ([x, y]: At): At => [x, y, 62];
  const shows = [['school', desk!, 'Grade: A', 'Done', 'yes'], ['school', door!, 'Grade: A', 'Not allowed', 'no'], ['school', desk!, 'Mark: A', 'Wrong form', 'no'], ['clinic', away!, 'Grade: A', 'No grades here', 'no']] as const;
  shows.forEach(([type, from0, says, answer, kind], i) => {
    const at = asks[i]!;
    // what is refused does not get into the house
    s.thing([0, 0], (follow) => `<g ${follow(flight(above(from0), wallOf(type), at, 1.05, kind === 'yes' ? {} : { part: 0.5, goes: 0.7 }))}>${sheetOf(says)}</g>`, undefined, 'air', 900);
    s.sign(roofOf(type), answer, at + ANSWERS, i === 3 ? ends : at + 2.7, kind);
  });
  written!.found.push([asks[0]! + ANSWERS - 0.1, asks[0]! + 2.6]);
  const picture = s.done(0.5);
  return { picture, still: ends - 0.4, turns: [0, builds - 0.3, speaks, changes, acts], answers: asks.map((at) => at + ANSWERS) };
}
