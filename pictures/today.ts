/**
 * What usually happens to a drawing on a whiteboard, between the board and our way. Its steps are cut out and go into different
 * files, and the arrows fall down. Each file writes its log, and a trace ties the lines of one request together. Then an AI reads
 * all of it and draws the board again, and where the lines say nothing it has to guess. All of this is drawn. Nobody recorded it,
 * and the page says so. Its log says only what the real run in ../record could have told without its reasons.
 */
import { closed, head, line, wide, written, type Spot } from './kit/hand.ts';
import type { Moves } from './kit/iso.ts';
import { helper } from './kit/person.ts';
import { Track } from './kit/track.ts';
import { FLOW } from './run.ts';
import { sizeOf, type Whiteboard } from './whiteboard.ts';

export interface Times {
  /** When the steps are cut out of the board. */ readonly cut: number;
  /** When the files write their logs. */ readonly logs: number;
  /** When the AI reads them. */ readonly reads: number;
  /** When the drawing of the board is back. */ readonly back: number;
}

/** Where each step goes. A file is a window with a name, and it has its place first among the four, and then as a row of the log. */
const [WIDE, HIGH, NAME] = [184, 112, 26] as const;
interface File { readonly name: string; readonly kind: string; readonly at: Spot; readonly steps: readonly string[] }
export const FILES: readonly File[] = [
  { name: 'Controller', kind: 'control', at: [10, 58], steps: ['asked'] },
  { name: 'Order model', kind: 'model', at: [206, 58], steps: ['find', 'points', 'rule'] },
  { name: 'Payment service', kind: 'service', at: [206, 196], steps: ['pay'] },
  { name: 'View', kind: 'view', at: [10, 196], steps: ['no'] },
];
const ROW = (i: number): Spot => [10, 16 + i * 88];

/** The lines of the logs: which file writes it, where it stands, and what it says. A line without words is one of the many others. */
const LOG: readonly (readonly [file: number, x: number, y: number, text: string])[] = [
  [0, 74, 46, 'POST /refunds'], [0, 262, 12, ''], [0, 334, 46, ''],
  [1, 78, 46, 'order A-17'], [1, 292, 12, ''], [1, 218, 46, '120 points'],
  [2, 66, 46, ''], [2, 232, 12, ''], [2, 176, 46, 'health ok'],
  [3, 104, 46, ''], [3, 318, 46, 'No refund'], [3, 252, 12, ''],
];
/** The lines of this one request, in the order of time. The payment was never asked, so its log has none. */
const TRACE = ['POST /refunds', 'order A-17', '120 points', 'No refund'] as const;

/** "Find order" as the name of a function. */
export const nameOf = (step: string): string => step.replace(/\W/g, ' ').trim().split(' ').map((word, i) => (i ? word[0]!.toUpperCase() : word[0]!.toLowerCase()) + word.slice(1)).join('') + '()';

/** What the AI draws: only what the log told, and one box that it cannot fill. */
const SHEET = { x: 12, y: 14, w: 376, h: 220 } as const;
const GUESS: Readonly<Record<string, Spot>> = { asked: [70, 70], find: [200, 70], points: [330, 70], no: [330, 178] };
const UNKNOWN: Spot = [150, 178];
/** Its arrows. It is not sure of the last two. */
const LEADS: readonly (readonly [from: string, to: string, sure: boolean])[] = [['asked', 'find', true], ['find', 'points', false], ['points', 'no', false]];
const ROBOT: Spot = [58, 312];

export function today({ cut, logs, reads, back }: Times, board: Pick<Whiteboard, 'boxes' | 'arrows'>): (follow: Moves) => string {
  return (follow) => {
    const comes = (at: number, track = new Track({ o: 0, y: 12 })) => track.to(at, 0.35, { o: 1, y: 0 }, 'out');

    // the arrows are left over, and they fall
    const arrows = board.arrows.map(({ at: [x, y], outline }, i) => `<path class="ink lost" d="${outline}" ${follow(new Track({ o: 0, x, y }).to(cut, 0.05, { o: 1 }).to(cut + 0.45 + i * 0.08, 0.95, { y: 400, r: i % 2 ? 70 : -95 }, 'in').to(cut + 1.5 + i * 0.08, 0.05, { o: 0 }))}/>`).join('');

    // the files, and in each of them the steps that go there
    const lands: Record<string, { at: Spot; when: number }> = {};
    let n = 0;
    const files = FILES.map(({ name, kind, at, steps }, i) => {
      const [x, y] = at;
      const row = ROW(i);
      const code = steps.map((id, k) => {
        const spot: Spot = [22, NAME + 21 + (steps.length === 1 ? 1 : k) * 25];
        const when = cut + 1.55 + n * 0.24;
        n += 1;
        lands[id] = { at: [x + spot[0] + 50, y + spot[1] - 4], when };
        return `<text class="function" x="${spot[0]}" y="${spot[1]}" ${follow(new Track({ o: 0 }).to(when + 0.5, 0.2, { o: 1 }))}>${nameOf(FLOW.boxes[id]!)}</text>`;
      }).join('');
      // what else stands in such a file
      const rest = (steps.length === 1 ? [[14, 96], [22, 128], [22, 76], [14, 40]] : [[14, 60], [30, 96], [30, 70], [30, 112]]).map(([from, long], k) => { const at = NAME + (steps.length === 1 ? [15, 28, 56, 70][k]! : [6, 32, 57, 80][k]!); return `M${from} ${at}h${long}`; }).join('');
      const moves = new Track({ o: 0, x, y: y + 14 }).to(cut + 0.75 + i * 0.1, 0.4, { o: 1, y }, 'out').to(logs + i * 0.07, 0.7, { x: row[0], y: row[1] }).to(reads + 0.5, 0.35, { o: 0 });
      const frame = (high: number, seed: number) => line(closed([[0, 0], [WIDE, 0], [WIDE, high], [0, high]], i + seed), i + seed + 9);
      const size = 1.18;
      const title = written(name, [12 + (wide(name) * size) / 2, NAME - 7.5], size).map(({ d }) => d).join('');
      return `<g class="file ${kind}" ${follow(moves)}><g ${follow(new Track().to(logs, 0.35, { o: 0 }))}><rect class="window" width="${WIDE}" height="${HIGH}"/><path class="other" d="${rest}"/>${code}<path class="edge" d="${frame(HIGH, 60)}"/></g><path class="title" d="${frame(NAME, 80)}"/><path class="edge" d="${title}"/></g>`;
    }).join('');

    const steps = Object.entries(board.boxes).map(([id, { at: [x, y], outline, words }]) => {
      const { at, when } = lands[id]!;
      const [w, h] = sizeOf(id);
      const track = new Track({ o: 0, x, y }).to(cut, 0.05, { o: 1 }).to(cut + 0.1, 0.35, { r: x % 2 ? 4 : -4, s: 0.94 }, 'back').to(when, 0.6, { x: at[0], y: at[1], s: 0.3, r: 0 }).to(when + 0.5, 0.15, { o: 0 });
      return `<g class="cut" ${follow(track)}>${id === 'rule' ? '' : `<rect class="sheet-shade" x="${3 - w}" y="${4 - h}" width="${2 * w}" height="${2 * h}"/><rect x="${-w}" y="${-h}" width="${2 * w}" height="${2 * h}"/>`}<path class="ink${id === 'rule' ? ' asks-ink filled' : ''}" d="${outline}"/><path class="ink" d="${words}"/></g>`;
    }).reverse().join('');

    // each file writes what it has done, and the trace finds the lines of this one request
    const places = LOG.map(([file, x, y, text], i) => ({ text, x: ROW(file)[0] + x, y: ROW(file)[1] + y, wide: text ? text.length * 6.9 + 18 : 58 + (i % 3) * 9, when: logs + 0.75 + file * 0.32 + (i % 3) * 0.14 }));
    const eaten = (i: number) => reads + 0.55 + i * 0.07;
    const lines = places.map(({ text, x, y, wide, when }, i) => {
      const own = TRACE.includes(text as never);
      const track = new Track({ o: 0, x, y: y - 10 }).to(when, 0.25, { o: 1, y }, 'out').to(eaten(i), 0.55, { x: ROBOT[0], y: ROBOT[1] - 6, s: 0.25, r: i % 2 ? 50 : -50 }, 'in').to(eaten(i) + 0.45, 0.1, { o: 0 });
      const inner = text ? `<text y="4">${text}</text>` : `<path d="M${-wide / 2 + 9} -3.500H${wide / 2 - 12}M${-wide / 2 + 9} 4H${wide / 2 - 22 - (i % 3) * 5}"/>`;
      return `<g class="slip${text ? ' says' : ''}${own ? ' own' : ''}" ${follow(track)}><rect x="${(-wide / 2).toFixed(1)}" y="-11.500" width="${wide.toFixed(1)}" height="23" rx="4"/>${inner}</g>`;
    }).join('');
    const own = TRACE.map((text) => places.find((place) => place.text === text)!);
    const ties = logs + 2.4;
    const thread = own.map(({ x, y }, i) => { const last = own[i - 1]; return last ? (last.y === y ? `H${x}` : `C${last.x} ${last.y + 44} ${x} ${y - 44} ${x} ${y}`) : `M${x} ${y}`; }).join('');
    const label: Spot = [own[0]!.x + 118, own[0]!.y];
    const trace = `<g ${follow(new Track().to(reads + 0.35, 0.3, { o: 0 }))}><path class="tie" pathLength="1" d="M${label[0]} ${label[1]}H${own[0]!.x}${thread.replace(/^M\S+ \S+/, '')}" ${follow(new Track({ o: 0, line: 0 }).to(ties, 0.05, { o: 1 }).to(ties, 1.3, { line: 1 }))}/><g ${follow(comes(ties - 0.2))}><g transform="translate(${label[0]} ${label[1]})"><rect class="tie-name" x="-31" y="-11.500" width="62" height="23" rx="11.500"/><text class="tie-text" y="4.200">1 trace</text></g></g></g>`;

    // the AI reads all of it, and draws what it can
    const draws = reads + 1.75;
    let t = draws;
    const drawing: string[] = [];
    const stroke = (d: string, kind: string, takes: number) => { drawing.push(`<path class="ink ${kind}" pathLength="1" d="${d}" ${follow(new Track({ o: 0, line: 0 }).to(t, 0.02, { o: 1 }).to(t, takes, { line: 1 }, 'even'))}/>`); t += takes; };
    const boxed = ([x, y]: Spot, seed: number) => line(closed([[x - 46, y - 29], [x + 46, y - 31], [x + 45, y + 30], [x - 47, y + 29]], seed), seed + 5);
    const doubt = (x: number, y: number, when: number) => `<g ${follow(new Track({ o: 0, x, y, s: 0.4, r: -20 }).to(when, 0.3, { o: 1, s: 1, r: 6 }, 'back'))}><path class="ink doubt" d="${written('?', [0, 0], 2)[0]!.d}"/></g>`;
    const doubts: string[] = [];
    Object.entries(GUESS).forEach(([id, at], i) => {
      for (const [from, to, sure] of LEADS.filter((lead) => lead[1] === id)) {
        const [[ax, ay], [bx, by]] = [GUESS[from]!, GUESS[to]!];
        const [a, b]: [Spot, Spot] = ay === by ? [[ax + 50, ay], [bx - 52, by]] : [[ax, ay + 33], [bx, by - 35]];
        stroke(line([a, b], i + 40, 1) + head(a, b), 'maybe', 0.16);
        if (!sure) doubts.push(ay === by ? doubt((a[0] + b[0]) / 2, a[1] - 16, t) : doubt(a[0] - 18, (a[1] + b[1]) / 2 + 9, t));
      }
      stroke(boxed(at, i + 31), 'maybe', 0.24);
      const words = FLOW.boxes[id]!.split(' ');
      stroke(words.flatMap((word, k) => written(word, [at[0], at[1] + (k - (words.length - 1) / 2) * 18 + 5.5], 1.15).map(({ d }) => d)).join(''), 'maybe', 0.3);
    });
    stroke(boxed(UNKNOWN, 77), 'empty', 0.2);
    doubts.push(doubt(UNKNOWN[0], UNKNOWN[1] + 11, t));
    const guessed = t + 0.3;
    if (guessed > back - 1.4) throw new Error(`The AI has drawn at ${guessed.toFixed(2)} s, and the board is back at ${back} s.`);
    const { x, y, w, h } = SHEET;
    const tape = (at: number, turn: number) => `<rect class="tape-strip" x="-23" y="-7" width="46" height="14" transform="translate(${at} ${y + 2}) rotate(${turn})"/>`;
    const sheet = `<g ${follow(comes(draws - 0.45).to(back - 0.15, 0.35, { o: 0, y: 10 }, 'in'))}><rect class="sheet-shade" x="${x + 3}" y="${y + 5}" width="${w}" height="${h}"/><rect class="again" x="${x}" y="${y}" width="${w}" height="${h}"/>${tape(x + 40, -5)}${tape(x + w - 40, 4)}${drawing.join('')}${doubts.join('')}</g>`;

    const floats = new Track();
    for (let at = reads + 0.6, up = true; at < back - 0.8; at += 0.7, up = !up) floats.to(at, 0.7, { y: up ? -5 : 0, r: up ? 4 : -3 });
    const robot = `<g ${follow(new Track({ o: 0, x: ROBOT[0] - 60, y: ROBOT[1] }).to(reads, 0.6, { o: 1, x: ROBOT[0] }, 'back').to(back - 0.1, 0.35, { o: 0 }))}><ellipse cy="42" rx="26" ry="8" fill="#000" fill-opacity=".3"/><g ${follow(floats)}><g transform="scale(1.9)">${helper()}</g></g></g>`;
    const says = `<g ${follow(new Track({ o: 0, x: ROBOT[0] + 46, y: ROBOT[1] - 6, s: 0.6 }).to(guessed, 0.3, { o: 1, s: 1 }, 'back').to(back - 0.1, 0.25, { o: 0 }))}><path class="thinks" d="M0 0L14 -7V-10Q14 -20 24 -20H226Q236 -20 236 -10V10Q236 20 226 20H24Q14 20 14 10V7Z"/><text class="thought" x="125" y="5">Because of the points?</text></g>`;

    return `${arrows}${files}${steps}${trace}${lines}${sheet}${says}${robot}`;
  };
}
