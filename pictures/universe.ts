/**
 * The story at the top of the page, from the whiteboard to the family. Somebody draws the business steps on a whiteboard. The usual
 * way (./today.ts): the steps go into different files, logs and traces come, and an AI has to work the drawing out again. Our way:
 * the drawing stays, it is laid down, and each box of it becomes a step of the code. It runs, somebody asks why, and then the
 * picture goes from the flow to the family: both patterns, and the libraries of each (./family.ts).
 */
import { readFileSync } from 'node:fs';
import { drawing, type Picture } from './kit/iso.ts';
import { Sheet } from './kit/frames.ts';
import { Track } from './kit/track.ts';
import { family, MIDDLE } from './family.ts';
import { FLOW, runPicture } from './run.ts';
import { today } from './today.ts';
import { onFloor, whiteboard, type Whiteboard } from './whiteboard.ts';
import { WORLDS } from './worlds.ts';

const [W, H] = [400, 372];
/** The line of the recorded code that makes each step, up to its name. */
const code = readFileSync(new URL('../record/refund.mjs', import.meta.url), 'utf8');
export const CALLS = Object.values(FLOW.boxes).map((name) => {
  const call = code.match(new RegExp(`\\.?\\w+\\((?:'\\w+', )?'${name.replace('?', '\\?')}'`))?.[0];
  if (!call) throw new Error(`The recorded code has no step "${name}".`);
  return { before: call.slice(0, -name.length - 1), name, long: `${call}, …)`.length };
});

export interface Story { /** The drawing on the whiteboard. */ readonly strokes: Whiteboard['strokes']; readonly sheet: Sheet; readonly picture: Picture; readonly drawn: string; readonly turns: readonly number[]; readonly says: string }

export function universe(): Story {
  const around = 8.2;
  const [draws, cut, logs, reads, back, lies, long] = [0.25, 5.6, 11.4, 17.2, 23.8, 25.4, 1.5];
  const start = lies + long;
  const run = runPicture({ start, each: 0.7, quick: 1.35, stays: around, looks: 1.7 });
  const board = whiteboard({ draws, cut, back, lies, long }, run.picture);
  const between = today({ cut, logs, reads, back }, board);
  if (board.drawn > cut - 0.5) throw new Error(`The board is drawn at ${board.drawn.toFixed(2)} s and cut at ${cut} s.`);
  const away = run.walked + 0.1;
  const { seconds } = run.picture;
  // it goes dark while the way back is still lit
  const ends = run.still + 0.1;
  const small = 0.27;

  const outer = drawing(WORLDS.run, [W, H], seconds, (follow) => {
    const { below, above } = family(follow, away, ends);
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

    // the flow becomes small, and goes to its place
    const [x, y] = MIDDLE.flow;
    const zoom = new Track().to(away, 1.5, { x: x - (W / 2) * small, y: y - (H / 2) * small, s: small }).to(ends, 0.35, { o: 0 });
    return `${below}<g ${follow(zoom)}>¤</g>${board.board(follow)}${between(follow)}${calls}${above}`;
  });

  // before anything moves, the finished drawing stands there: the first thing the story shows
  const still = cut - 0.4;
  const sheet = new Sheet(outer, still);
  const first = sheet.also(run.picture);
  const ground = sheet.add(new Track({ o: 0 }).to(lies + long - 0.22, 0.22, { o: 1 }));
  // the ways of the flow go with it; only the lines of the floor stay where they are
  const part = run.picture.ground.indexOf('<g transform');
  const [floor, ways] = [run.picture.ground.slice(0, part), run.picture.ground.slice(part)];
  return { strokes: board.strokes, sheet, picture: { ...outer, ground: floor }, drawn: outer.at(still).replace('¤', () => `<g data-m="${ground['data-m']}" style="${ground.style}">${ways}${onFloor(run.picture, board.floor)}</g>` + run.picture.at(still, first)), turns: [0, cut - 0.1, logs - 0.1, reads - 0.1, back - 0.1, run.turns[1]!, away + 0.4], says: run.says };
}
