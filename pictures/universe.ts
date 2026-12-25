/**
 * The story at the top of the page, from the pile to the family: loose log lines, a flow that gives each of them its place, a run
 * and the walk back, and then the camera goes away. The flow is the middle, and the libraries go around it.
 */
import { drawing, type Picture } from './kit/iso.ts';
import { Sheet } from './kit/frames.ts';
import { Track } from './kit/track.ts';
import { PLANETS, type Planet } from './planets.ts';
import { runPicture } from './run.ts';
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
const LINES: readonly (readonly [step: string, text: string, x: number, y: number, turn: number])[] = [
  ['asked', 'order A-17', 66, 262, -14], ['find', '45 days ago', 306, 96, 11], ['points', '120 points', 226, 296, 8], ['rule', '45 > 30', 118, 74, -9], ['no', 'No refund', 196, 176, -5],
  ['asked', '', 330, 236, 18], ['find', '', 92, 158, 9], ['points', '', 262, 214, -19], ['rule', '', 214, 92, 16], ['no', '', 146, 226, 13],
  ['asked', '', 268, 150, -8], ['pay', '', 128, 308, -12], ['find', '', 322, 300, -6], ['pay', '', 60, 104, 14], ['rule', '', 178, 256, -17],
];

export interface Story { readonly sheet: Sheet; readonly picture: Picture; readonly drawn: string; readonly turns: readonly number[]; readonly says: string }

export function universe(): Story {
  const start = 2.3;
  const around = 9.5;
  const run = runPicture({ start, quick: 1.35, stays: around, looks: 1.9 });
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

    // the loose lines, and how each goes to its step
    const order = Object.keys(run.steps);
    const lines = LINES.map(([step, text, x, y, turn], i) => {
      const [tx, ty] = run.steps[step]!;
      const wide = text ? text.length * 7 + 16 : 62;
      const goes = start - 0.25 + order.indexOf(step) * 0.16 + (i % 3) * 0.05;
      const track = new Track({ o: 0, x, y: y - 16, r: turn * 1.6, s: 0.9 }).to(0.1 + i * 0.045, 0.4, { o: 1, y, r: turn, s: 1 }, 'out').to(goes, 0.55, { x: tx, y: ty, r: 0, s: 0.62 }, 'soft').to(goes + 0.5, 0.15, { o: 0 });
      const inner = text ? `<text y="4">${text.replace('>', '&gt;')}</text>` : `<path d="M${-wide / 2 + 9} -4H${wide / 2 - 14}M${-wide / 2 + 9} 4H${wide / 2 - 24 - (i % 3) * 5}"/>`;
      return `<g class="slip${text ? ' says' : ''}" ${follow(track)}><rect x="${-wide / 2}" y="-12" width="${wide}" height="24" rx="4"/>${inner}</g>`;
    }).reverse().join('');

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
    return `${night}${sun}${rings}<g ${follow(zoom)}>¤</g>${lines}${name}${family}`;
  });

  const still = ends - 1.2;
  const sheet = new Sheet(outer, still);
  const first = sheet.also(run.picture);
  const ground = sheet.add(new Track({ o: 0 }).to(start, 0.5, { o: 1 }));
  // the ways of the flow go with it; only the lines of the floor stay where they are
  const cut = run.picture.ground.indexOf('<g transform');
  const [floor, ways] = [run.picture.ground.slice(0, cut), run.picture.ground.slice(cut)];
  return { sheet, picture: { ...outer, ground: floor }, drawn: outer.at(still).replace('¤', () => `<g data-m="${ground['data-m']}" style="${ground.style}">${ways}</g>` + run.picture.at(still, first)), turns: [0, start, run.turns[2]!, away + 0.4], says: run.says };
}
