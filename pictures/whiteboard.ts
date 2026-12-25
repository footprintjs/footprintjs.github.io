/**
 * The whiteboard where the flow of the page begins. Its boxes, names and arrows are those of the chart that the library
 * draws from the code (../record), and they lie where the blocks of the flow will stand. So the board can be laid down on
 * the floor, and each block comes down on its own drawing.
 */
import { closed, head, line, wide, written, type Spot } from './kit/hand.ts';
import { seen, type Moves, type Picture } from './kit/iso.ts';
import { Track } from './kit/track.ts';
import { FLOW, PLACES } from './run.ts';

/** How the drawing stands in the picture before it lies down. The picture itself is the board. */
const STANDS = { x: 80.5, y: 82, sx: 0.8, sy: 0.8 } as const;
/** Lying on the floor is a turn and then a look from above: this is how wide and how high that makes it. */
const LIES = { turn: 45, wide: Math.sqrt(1.5), high: Math.SQRT1_2 } as const;
/** While it lies down, all of it is in the picture: this is its middle, how large it is then, and which part of the time that takes. */
const DOWN = { middle: [150, 113] as Spot, scale: 0.55, part: 0.68 } as const;
/** Half of a box and half of a decision. Both are a little larger than the block that comes on them. */
const [BOX, ASKS] = [[59, 38], [68, 45]] as const;
const RULE = 'rule';

type Edge = { readonly from: Spot; readonly to: Spot };
const half = (id: string) => (id === RULE ? ASKS : BOX);
/** An arrow goes from the side of one box to the side of the next, with a little air. */
function between(a: string, b: string): Edge {
  const [[ax, ay], [bx, by]] = [PLACES[a]!, PLACES[b]!];
  const flat = Math.abs(bx - ax) > Math.abs(by - ay);
  const [way, side] = flat ? [Math.sign(bx - ax), 0] : [Math.sign(by - ay), 1];
  const off = (id: string, air: number) => half(id)[side]! + air;
  return flat
    ? { from: [ax + way * off(a, 3), ay], to: [bx - way * off(b, 5), by] }
    : { from: [ax, ay + way * off(a, 3)], to: [bx, by - way * off(b, 5)] };
}

export interface Times {
  /** When the pen begins. */ readonly draws: number;
  /** When its steps are cut out of it, and when the whole drawing is back. */ readonly cut: number; readonly back: number;
  /** When it lies down, and how long that takes. */ readonly lies: number; readonly long: number;
}

/** Something cut out of the drawing: where its middle is in the picture, and its lines around that middle. */
export interface Piece { readonly at: Spot; readonly outline: string; readonly words: string }

export interface Whiteboard {
  /** The board as somebody draws on it. */ readonly board: (follow: Moves) => string;
  /** What stays of the drawing on the floor, below the blocks. */ readonly floor: string;
  /** When everything is drawn. */ readonly drawn: number;
  /** Every stroke in the order of the pen, and what it belongs to: a step, the ways between them, or the note. */ readonly strokes: readonly { readonly d: string; readonly kind: string; readonly of: string }[];
  /** The boxes by their step, and the arrows between them. */ readonly boxes: Readonly<Record<string, Piece>>; readonly arrows: readonly Piece[];
}

/** Half of the size of a box as it stands in the picture. */
export const sizeOf = (id: string): Spot => [half(id)[0] * STANDS.sx, half(id)[1] * STANDS.sy];
/** A place on the board, in the picture. */
const stands = ([x, y]: Spot): Spot => [STANDS.x + x * STANDS.sx, STANDS.y + y * STANDS.sy];
/** The same lines, as large as they stand in the picture, with this place of the board as [0, 0]. */
const cutOut = ([x, y]: Spot, outline: string, words = ''): Piece => {
  const own = (d: string) => d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, a, b) => `${((Number(a) - x) * STANDS.sx).toFixed(1)} ${((Number(b) - y) * STANDS.sy).toFixed(1)}`);
  return { at: stands([x, y]), outline: own(outline), words: own(words) };
};

export function whiteboard({ draws, cut, back, lies, long }: Times, run: Picture): Whiteboard {
  const marks: { d: string; kind: string; of: string; from: number; to: number }[] = [];
  let of = '';
  const boxes: Record<string, Piece> = {};
  const arrows: Piece[] = [];
  const pen: { at: Spot; t: number }[] = [];
  /** What stays on the floor: all but the note. */
  const light: string[] = [];
  let t = draws;
  const mark = (d: string, kind: string, takes: number) => { marks.push({ d, kind, of, from: t, to: t + takes }); t += takes; };
  const moves = (at: Spot, takes: number) => { pen.push({ at, t }); t += takes; pen.push({ at, t }); };
  const write = (text: string, at: Spot, size: number, kind: string, stays = true, each = 0.026) => {
    const letters = written(text, at, size);
    for (const { d, at: spot } of letters) { pen.push({ at: [spot[0], spot[1] + 3 * size], t: t + each / 2 }); mark(d, kind, each); if (stays) light.push(d); }
    return letters.map(({ d }) => d).join('');
  };

  const ways = FLOW.ways.map(([a, b]) => ({ a, b, ...between(a, b) }));
  Object.entries(FLOW.boxes).forEach(([id, name], i) => {
    const [x, y] = PLACES[id]!;
    const [w, h] = half(id);
    // the arrow to it comes first
    of = 'ways';
    ways.filter(({ b }) => b === id).forEach(({ a, from, to }) => {
      const [shaft, tip] = [line([from, to], i + 3, 1), head(from, to)];
      light.push(shaft, tip);
      arrows.push(cutOut([(from[0] + to[0]) / 2, (from[1] + to[1]) / 2], shaft + tip));
      pen.push({ at: from, t });
      mark(shaft, 'ink way-ink', 0.12);
      pen.push({ at: to, t });
      mark(tip, 'ink way-ink', 0.06);
      if (a === RULE) write(to[1] < from[1] ? 'yes' : 'no', [x + 20, (from[1] + to[1]) / 2 + 5], 1.25, to[1] < from[1] ? 'ink yes-ink' : 'ink no-ink');
    });
    of = id;
    const corners = closed(id === RULE ? [[x, y - h], [x + w, y], [x, y + h], [x - w, y]] : [[x - w, y - h], [x + w, y - h], [x + w, y + h], [x - w, y + h]], i + 1);
    const outline = line(corners, i + 20);
    light.push(outline);
    corners.slice(0, 5).forEach((at, k) => pen.push({ at, t: t + (k * 0.26) / 4 }));
    mark(outline, `ink${id === RULE ? ' asks-ink' : ''}`, 0.26);
    // two words stand on two lines, so they can be large
    const words = name.split(' ');
    const size = Math.min(1.5, ...words.map((word) => (w * (id === RULE ? 1.05 : 1.7)) / wide(word)));
    boxes[id] = cutOut([x, y], outline, words.map((word, k) => write(word, [x, y + (k - (words.length - 1) / 2) * 21 + 5 * size], size, 'ink')).join(''));
  });
  // the rule behind the decision, on a note
  of = 'note';
  moves([-20, 178], 0.06);
  const note: Spot = [-6, 214];
  const noted = t;
  t += 0.2;
  write('within', [note[0], note[1] - 5], 1.4, 'ink', false);
  write('30 days', [note[0], note[1] + 20], 1.4, 'ink', false);
  const drawn = t;

  const board = (follow: Moves): string => {
    const [x, y, k] = [...run.place([0, 0]), run.scale] as const;
    const paper = new Track({ o: 0, x: note[0], y: note[1] + 6, r: 6 }).to(noted, 0.2, { o: 1, y: note[1], r: -3 }, 'back').to(lies + DOWN.part * long, 0.26 * long, { o: 0 });
    const strokes = marks.map(({ d, kind, from, to }) => `<path class="${kind}" pathLength="1" d="${d}" ${follow(new Track({ o: 0, line: 0 }).to(from, 0.02, { o: 1 }).to(from, to - from, { line: 1 }, 'even'))}/>`).join('');

    const hand = new Track({ o: 0, x: pen[0]!.at[0], y: pen[0]!.at[1] - 30 }).to(0, draws, { o: 1, x: pen[0]!.at[0], y: pen[0]!.at[1] });
    let last = draws;
    for (const { at, t: when } of pen) { if (when > last) hand.to(last, when - last, { x: at[0], y: at[1] }, 'even'); last = Math.max(last, when); }
    hand.to(drawn, 0.35, { o: 0, x: note[0] + 90, y: note[1] + 60 });

    // it lies down, and then we come nearer: to the place and the size of the flow
    const [mx, my] = seen(DOWN.middle);
    const down = DOWN.part * long;
    const lie = new Track(STANDS)
      .to(lies, down, { x: run.size[0] / 2 - mx * DOWN.scale, y: run.size[1] / 2 - my * DOWN.scale, sx: LIES.wide * DOWN.scale, sy: LIES.high * DOWN.scale })
      .to(lies + down, long - down, { x, y, sx: LIES.wide * k, sy: LIES.high * k });
    const turn = new Track().to(lies, down, { r: LIES.turn });
    return `<g ${follow(new Track().to(cut, 0.4, { o: 0 }).to(back, 0.45, { o: 1 }).to(lies + long - 0.15, 0.25, { o: 0 }))}><g ${follow(lie)}><g ${follow(turn)}><g ${follow(paper)}><rect class="note" x="-46" y="-36" width="92" height="76" rx="2"/></g>${strokes}`
      + `<g ${follow(hand)}><g transform="rotate(38)"><path class="nib" d="M-2.5 -9L0 0L2.5 -9Z"/><rect class="pen" x="-7" y="-78" width="14" height="70" rx="5"/><rect class="pen-label" x="-7" y="-56" width="14" height="30"/></g></g></g></g></g>`;
  };
  return { board, floor: `<path class="chalk" d="${light.join('')}"/>`, drawn, strokes: marks.map(({ d, kind, of: owner }) => ({ d, kind, of: owner })), boxes, arrows };
}
/** Lays the drawing of the board flat, where the flow stands. */
export const onFloor = (run: Picture, inner: string): string => {
  const [[x, y], k] = [run.place([0, 0]), run.scale];
  return `<g transform="translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${(LIES.wide * k).toFixed(4)} ${(LIES.high * k).toFixed(4)}) rotate(${LIES.turn})">${inner}</g>`;
};
