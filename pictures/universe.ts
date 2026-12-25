/**
 * The story at the top of the page, from the whiteboard to the family. Somebody draws the business steps on a whiteboard. The usual
 * way: the board is wiped, and loose log lines are left. Our way: the drawing stays, it is laid down, and each box of it becomes a
 * step of the code. It runs, somebody asks why, and then the camera goes away: the flow is the middle, and the libraries go around it.
 */
import { readFileSync } from 'node:fs';
import { drawing, type Picture } from './kit/iso.ts';
import { Sheet } from './kit/frames.ts';
import { Track } from './kit/track.ts';
import { PLANETS, type Planet } from './planets.ts';
import { FLOW, runPicture } from './run.ts';
import { onFloor, whiteboard } from './whiteboard.ts';
import { WORLDS } from './worlds.ts';

const [W, H] = [400, 372];
const [CX, CY] = [W / 2, H / 2 - 6];
/** The two ways around: how wide they are. Both are seen from the same height. */
const [INNER, OUTER, TILT] = [106, 170, 0.8];

interface Island { readonly name: string; /** What goes around it. */ readonly also?: string; readonly planet: Planet; readonly ring: number; readonly from: number; readonly by: number }
const ISLANDS: readonly Island[] = [
  { name: 'footprintjs', planet: PLANETS.footprintjs, ring: INNER, from: 166, by: 20 },
  { name: 'foottrace', planet: PLANETS.foottrace, ring: INNER, from: 350, by: 20 },
  { name: 'AgentFootprint', planet: PLANETS.agentfootprint, ring: OUTER, from: 214, by: 20 },
  { name: 'HACI Footprint', planet: PLANETS.hcifootprint, ring: OUTER, from: 298, by: 18 },
  { name: 'VizFootprint', planet: PLANETS.vizfootprint, ring: OUTER, from: 42, by: 14 },
  { name: 'StoryReel', planet: PLANETS.stories, ring: OUTER, from: 123, by: 14 },
  { name: 'Blueprint', also: 'with Smallbusiness', planet: PLANETS.blueprint, ring: OUTER, from: 80, by: 14 },
];

/** The loose lines: what the run really wrote, between lines that say nothing. */
const LINES: readonly (readonly [text: string, x: number, y: number, turn: number])[] = [
  ['order A-17', 66, 262, -14], ['45 days ago', 306, 96, 11], ['120 points', 226, 296, 8], ['45 > 30', 118, 74, -9], ['No refund', 196, 176, -5],
  ['', 330, 236, 18], ['', 92, 158, 9], ['', 262, 214, -19], ['', 214, 92, 16], ['', 146, 226, 13],
  ['', 268, 150, -8], ['', 128, 308, -12], ['', 322, 300, -6], ['', 60, 104, 14], ['', 178, 256, -17],
];

/** The line of the recorded code that makes each step, up to its name. */
const code = readFileSync(new URL('../record/refund.mjs', import.meta.url), 'utf8');
const CALLS = Object.values(FLOW.boxes).map((name) => {
  const call = code.match(new RegExp(`\\.?\\w+\\((?:'\\w+', )?'${name.replace('?', '\\?')}'`))?.[0];
  if (!call) throw new Error(`The recorded code has no step "${name}".`);
  return { before: call.slice(0, -name.length - 1), name, long: `${call}, …)`.length };
});

export interface Story { readonly sheet: Sheet; readonly picture: Picture; readonly drawn: string; readonly turns: readonly number[]; readonly says: string }

export function universe(): Story {
  const around = 8.2;
  const [draws, wiped, back, lies, long] = [0.25, 5.4, 8.9, 9.5, 1.5];
  const start = lies + long;
  const run = runPicture({ start, each: 0.7, quick: 1.35, stays: around, looks: 1.7 });
  const board = whiteboard({ draws, wiped, back, lies, long }, run.picture);
  if (board.drawn > wiped - 0.5) throw new Error(`The board is drawn at ${board.drawn.toFixed(2)} s and wiped at ${wiped} s.`);
  const away = run.walked + 0.1;
  const { seconds } = run.picture;
  // it goes dark while the way back is still lit
  const ends = run.still + 0.1;
  const small = 0.3;

  const outer = drawing(WORLDS.run, [W, H], seconds, (follow) => {
    // stars, and the light of the middle
    let sky = '';
    for (let i = 0; i < 46; i += 1) sky += `<circle cx="${(i * 97.3 + 13) % W}" cy="${(i * 61.7 + 29) % H}" r="${0.7 + (i % 3) * 0.45}" fill="#dfe6ff" fill-opacity="${0.35 + (i % 4) * 0.15}"/>`;
    const night = `<g ${follow(new Track({ o: 0 }).to(away + 0.3, 1.2, { o: 1 }).to(ends, 0.35, { o: 0 }))}>${sky}</g>`;
    const sun = `<g transform="translate(${CX} ${CY})"><circle class="light" r="104" ${follow(new Track({ o: 0, s: 0.4 }).to(away + 0.4, 1.1, { o: 1, s: 1 }).to(ends, 0.35, { o: 0 }))}/></g>`;
    const rings = [INNER, OUTER].map((ring, i) => `<ellipse class="orbit" pathLength="1" cx="${CX}" cy="${CY}" rx="${ring}" ry="${ring * TILT}" ${follow(new Track({ o: 0, line: 0 }).to(away + 0.6 + i * 0.35, 0.05, { o: 1 }).to(away + 0.6 + i * 0.35, 1.3, { line: 1 }).to(ends, 0.35, { o: 0 }))}/>`).join('');

    // the loose lines that are left when the board is wiped. When the drawing is back, they fall out of the picture
    const lines = LINES.map(([text, x, y, turn], i) => {
      const wide = text ? text.length * 7 + 16 : 62;
      const track = new Track({ o: 0, x, y: y - 26, r: turn * 1.6, s: 0.9 }).to(wiped + board.wipes * 0.75 + i * 0.05, 0.4, { o: 1, y, r: turn, s: 1 }, 'out').to(back - 0.15 + (i % 5) * 0.05, 0.5, { o: 0, y: y + 120, r: turn * 2.4 }, 'in');
      const inner = text ? `<text y="4">${text.replace('>', '&gt;')}</text>` : `<path d="M${-wide / 2 + 9} -4H${wide / 2 - 14}M${-wide / 2 + 9} 4H${wide / 2 - 24 - (i % 3) * 5}"/>`;
      return `<g class="slip${text ? ' says' : ''}" ${follow(track)}><rect x="${-wide / 2}" y="-12" width="${wide}" height="24" rx="4"/>${inner}</g>`;
    }).reverse().join('');

    // the code of each step, while its block comes down on the drawing
    const calls = CALLS.map((call, i) => {
      const [id, [x, y]] = Object.entries(run.steps)[i]!;
      const wide = call.long * 6.62 + 18;
      // below its block, where nothing stands yet. Below one of them is the decision, and below the last one the picture ends
      const at = id === 'pay' ? y - 47 : y + (id === 'no' ? 44 : 55);
      const near = id === 'no' ? W : x;
      const from = run.landed[i]! - 0.3;
      const track = new Track({ o: 0, x: Math.min(W - 5 - wide / 2, Math.max(5 + wide / 2, near)), y: at + 7 }).to(from, 0.25, { o: 1, y: at }, 'out').to((run.landed[i + 1] ?? run.landed[i]! + 1.1) - 0.42, 0.14, { o: 0 });
      return `<g class="call" ${follow(track)}><rect x="${(-wide / 2).toFixed(1)}" y="-13" width="${wide.toFixed(1)}" height="26" rx="6"/><text y="4">${call.before}<tspan>${call.name}</tspan>', …)</text></g>`;
    }).join('');

    // the flow becomes the middle
    const zoom = new Track().to(away, 1.5, { x: CX * (1 - small), y: (CY + 2) - (H / 2) * small, s: small }).to(ends, 0.35, { o: 0 });
    const name = `<g transform="translate(${CX} ${CY + 60})"><g class="middle" ${follow(new Track({ o: 0, y: -6 }).to(away + 1.2, 0.5, { o: 1, y: 0 }).to(ends, 0.35, { o: 0 }))}><rect x="-76" y="-11" width="152" height="22" rx="11"/><text y="4.500">The flowchart pattern</text></g></g>`;

    // the libraries come out of it, and go around it
    const family = ISLANDS.map((island, i) => {
      const spot = (angle: number) => ({ x: CX + island.ring * Math.cos((angle * Math.PI) / 180), y: CY + island.ring * TILT * Math.sin((angle * Math.PI) / 180) });
      const born = away + 1.4 + i * 0.22;
      const track = new Track({ o: 0, x: CX, y: CY, s: 0.2 }).to(born, 0.15, { o: 1 });
      const steps = 14;
      const there = born + 0.9;
      const on = (t: number) => spot(island.from + (island.by * (t - away)) / (ends - away));
      track.to(born, 0.9, { ...on(there), s: 1 }, 'out');
      for (let k = 1; k <= steps; k += 1) track.to(there + ((ends - there) * (k - 1)) / steps, (ends - there) / steps, on(there + ((ends - there) * k) / steps), 'even');
      track.to(ends, 0.35, { o: 0 });
      return { y: spot(island.from).y, svg: `<g class="island" ${follow(track)}>${island.planet(follow, there, ends)}<text y="39">${island.name}</text>${island.also ? `<text class="also" y="51.500">${island.also}</text>` : ''}</g>` };
    }).sort((a, b) => a.y - b.y).map(({ svg }) => svg).join('');
    return `${night}${sun}${rings}<g ${follow(zoom)}>¤</g>${board.board(follow)}${lines}${calls}${name}${family}`;
  });

  // before anything moves, the finished drawing stands there: the first thing the story shows
  const still = wiped - 0.4;
  const sheet = new Sheet(outer, still);
  const first = sheet.also(run.picture);
  const ground = sheet.add(new Track({ o: 0 }).to(lies + long - 0.22, 0.22, { o: 1 }));
  // the ways of the flow go with it; only the lines of the floor stay where they are
  const cut = run.picture.ground.indexOf('<g transform');
  const [floor, ways] = [run.picture.ground.slice(0, cut), run.picture.ground.slice(cut)];
  return { sheet, picture: { ...outer, ground: floor }, drawn: outer.at(still).replace('¤', () => `<g data-m="${ground['data-m']}" style="${ground.style}">${ways}${onFloor(run.picture, board.floor)}</g>` + run.picture.at(still, first)), turns: [0, wiped - 0.1, back - 0.1, run.turns[1]!, away + 0.4], says: run.says };
}
