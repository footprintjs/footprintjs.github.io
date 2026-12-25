/**
 * The small drawings of the front page, on the same whiteboard and with the same hand as its story: two ways to sort code, what an
 * AI has to do with each, the four steps, and the road to the libraries. The steps are those of the recorded chart (./run.ts).
 * They stand still. The page lets the pen draw them when a reader comes to them.
 */
import { closed, head, line, wide, written, type Spot } from './kit/hand.ts';
import { helper } from './kit/person.ts';
import { FLOW, PLACES } from './run.ts';
import { FILES, nameOf } from './today.ts';

/** One drawing: each line gets its number, so the pen draws them one after the other. */
class Pen {
  readonly parts: string[] = [];
  #n = 0;
  draw(d: string, kind = ''): this { this.parts.push(`<path class="pen-line${kind && ` ${kind}`}" pathLength="1" style="--i:${this.#n}" d="${d}"/>`); this.#n += 1; return this; }
  box([x, y]: Spot, w: number, h: number, kind = '', fill = 'sheet'): this {
    const corners = closed([[x - w, y - h], [x + w, y - h], [x + w, y + h], [x - w, y + h]], x + y);
    this.parts.push(`<path class="${fill}" d="M${corners.slice(0, 4).map(([a, b]) => `${a.toFixed(1)} ${b.toFixed(1)}`).join('L')}Z"/>`);
    return this.draw(line(corners, x + y + 7), kind);
  }
  words(text: string, at: Spot, size: number, kind = ''): this { return this.draw(written(text, at, size).map(({ d }) => d).join(''), kind); }
  arrow(from: Spot, to: Spot, kind = 'way'): this { return this.draw(line([from, to], from[0] + to[1], 1.2) + head(from, to), kind); }
  /** Something that is there at once, or comes when the pen is this far. */
  put(svg: string, late = false): this { this.parts.push(late ? `<g class="late" style="--i:${this.#n}">${svg}</g>` : svg); return this; }
  done([w, h]: Spot, seen: string): string { return `<svg class="doodle" data-draws viewBox="0 0 ${w} ${h}" role="img" aria-label="${seen}">${this.parts.join('')}</svg>`; }
}
const moved = ([x, y]: Spot, inner: string, scale = 1) => `<g transform="translate(${x} ${y})${scale === 1 ? '' : ` scale(${scale})`}">${inner}</g>`;

/** The flow of the whiteboard, at a place and in a size. */
function flow(pen: Pen, [left, top]: Spot, k: number, { kind = '', words = true, except = [] as readonly string[] } = {}): Pen {
  const spot = (id: string): Spot => [left + PLACES[id]![0] * k, top + PLACES[id]![1] * k];
  const [w, h] = [56 * k, 36 * k];
  for (const [id, name] of Object.entries(FLOW.boxes)) {
    const [x, y] = spot(id);
    for (const [from] of FLOW.ways.filter(([, to]) => to === id)) {
      const [a, b] = [spot(from), [x, y] as Spot];
      const flat = Math.abs(a[0] - b[0]) > Math.abs(a[1] - b[1]);
      const [dx, dy] = [Math.sign(b[0] - a[0]), Math.sign(b[1] - a[1])];
      const by = from === 'rule' ? h * 1.25 : h;
      pen.arrow(flat ? [a[0] + dx * (w + 3), a[1]] : [a[0], a[1] + dy * (by + 3)], flat ? [b[0] - dx * ((id === 'rule' ? w * 1.18 : w) + 4), b[1]] : [b[0], b[1] - dy * (h + 4)], `way ${kind}`);
    }
    if (id === 'rule') {
      const corners = closed([[x, y - h * 1.25], [x + w * 1.18, y], [x, y + h * 1.25], [x - w * 1.18, y]], 4);
      pen.put(`<path class="sheet" d="M${corners.slice(0, 4).map((at) => at.map((n) => n.toFixed(1)).join(' ')).join('L')}Z"/>`).draw(line(corners, 24), kind || 'asks');
    } else pen.box([x, y], w, h, kind);
    if (!words || except.includes(id)) continue;
    const both = name.split(' ');
    const size = Math.min(1.5 * k, ...both.map((word) => (w * (id === 'rule' ? 1.02 : 1.7)) / wide(word)));
    both.forEach((word, i) => pen.words(word, [x, y + (i - (both.length - 1) / 2) * 21 * k + 5 * size], size, kind));
  }
  return pen;
}

/** The usual files, with the same steps in them. */
export function byKind(): string {
  const pen = new Pen();
  FILES.forEach(({ name, kind, steps }, i) => {
    const [x, y, w, h] = [10 + (i % 2) * 196, 10 + Math.floor(i / 2) * 128, 184, 116];
    pen.box([x + w / 2, y + h / 2], w / 2, h / 2);
    pen.words(name, [x + 12 + (wide(name) * 1.25) / 2, y + 22], 1.25).draw(line([[x + 8, y + 31], [x + w - 8, y + 30]], i + 3));
    pen.put(steps.map((id, k) => `<text class="code-name ${kind}" x="${x + 14}" y="${y + 52 + k * 23}">${nameOf(FLOW.boxes[id]!)}</text>`).join(''), true);
  });
  return pen.done([400, 264], 'Four files: controller, order model, view and payment service. The six steps of a refund are spread over them.');
}
/** The same steps in the order in which they happen. */
export const byStep = (): string => flow(new Pen(), [54, 40], 0.84).put('<rect class="note" x="22" y="152" width="96" height="70" transform="rotate(-3 70 187)"/>').words('within', [70, 181], 1.35, 'on-note').words('30 days', [70, 204], 1.35, 'on-note')
  .done([400, 264], 'The same six steps as a flowchart: refund asked, find order, count points, in time, and then pay back or say no.');

const robot = (at: Spot, scale = 2) => moved(at, `<ellipse cy="21" rx="14" ry="4" class="ground"/>${helper()}`, scale);
const cloud = 'M96 118C70 122 58 96 78 82C70 56 104 40 124 54C140 24 196 22 214 46C244 26 288 40 288 66C318 70 320 108 292 114C284 136 244 140 228 126C204 144 160 142 148 124C130 136 104 134 96 118Z';

/** From files: the AI has to find the flow first. */
export function fromFiles(): string {
  const pen = new Pen();
  for (const [i, [x, y]] of ([[40, 214], [62, 236], [84, 258]] as const).entries()) {
    pen.box([x, y], 32, 40).draw(`M${x - 20} ${y - 24}h${26 + i * 5}M${x - 20} ${y - 11}h36M${x - 20} ${y + 2}h${30 - i * 6}M${x - 20} ${y + 15}h34`, 'faint');
  }
  pen.arrow([124, 246], [160, 246]);
  pen.put(robot([208, 246]));
  pen.put(`<path class="sheet" d="${cloud}" transform="translate(28 -14)"/>`).put(`<g transform="translate(28 -14)"><path class="pen-line faint" pathLength="1" style="--i:12" d="${cloud}"/></g>`);
  pen.draw('M222 142a7 6 0 1 0 .1 0M214 170a4.500 4 0 1 0 .1 0', 'faint');
  // what it has put together so far
  pen.box([146, 60], 22, 14, 'faint').box([214, 52], 22, 14, 'faint').box([288, 62], 20, 13, 'faint').box([226, 98], 22, 14, 'faint');
  pen.arrow([170, 58], [188, 54], 'faint');
  for (const [x, y] of [[178, 92], [250, 56], [276, 100]] as const) pen.words('?', [x, y + 8], 1.9, 'asks');
  return pen.done([360, 310], 'A robot reads a pile of files. In its thoughts it puts a flowchart together, with question marks where it does not know how the steps belong together.');
}
/** From the flow: the steps are there. */
export function fromFlow(): string {
  const pen = flow(new Pen(), [92, 30], 0.62);
  pen.arrow([86, 122], [86, 180]);
  pen.put(robot([86, 246]));
  pen.arrow([134, 246], [160, 246]);
  pen.box([204, 250], 34, 40);
  pen.draw('M184 228h38M184 241h28M184 254h34M184 267h22', 'good');
  pen.draw('M212 284L221 293L240 268', 'good thick');
  return pen.done([360, 310], 'A robot reads the flowchart from the whiteboard, and writes the code of a step.');
}

/** The four steps: draw, build, run, ask. */
export const STEPS: Readonly<Record<string, () => string>> = {
  draw: () => new Pen().box([36, 30], 26, 17).box([106, 30], 26, 17).arrow([65, 30], [76, 30]).draw(line(closed([[106, 66], [134, 86], [106, 106], [78, 86]], 3), 9), 'asks').arrow([106, 50], [106, 62]).words('?', [106, 93], 1.6, 'asks')
    .put('<g class="late" style="--i:7"><g transform="translate(48 96) rotate(38)"><path class="nib" d="M-2.500 -9L0 0L2.500 -9Z"/><rect class="pen" x="-6" y="-56" width="12" height="48" rx="4"/><rect class="pen-label" x="-6" y="-40" width="12" height="20"/></g></g>').done([150, 116], 'A pen draws a flowchart.'),
  build: () => new Pen().box([75, 58], 62, 46).draw('M15 32H135').draw('M26 48h36M34 63h58M34 78h44M26 93h22', 'way').draw('M98 78h20', 'good').done([150, 116], 'A window with code.'),
  run: () => new Pen().box([32, 34], 24, 16).box([118, 34], 24, 16).box([118, 88], 24, 16).arrow([59, 34], [90, 34]).arrow([118, 53], [118, 68])
    .draw(line(closed([[12, 62], [74, 62], [74, 110], [12, 110]], 5), 4), 'good').draw('M22 75h40M22 87h32M22 99h37', 'good').done([150, 116], 'A flow runs, and a record is written beside it.'),
  ask: () => new Pen().box([32, 86], 24, 16, 'good').box([79, 34], 24, 16, 'good').box([118, 86], 24, 16, 'good').arrow([104, 68], [90, 53], 'good').arrow([60, 53], [46, 68], 'good').words('Why?', [22, 34], 1.35, 'asks').done([150, 116], 'From the last step, green arrows lead back to the steps behind it.'),
};

/** The road from the story to the libraries: two lines, a middle, and footprints on it. */
export function road(): string {
  const way = 'C210 78 520 30 640 84S900 176 1200 118';
  const foot = '<path d="M-3 7C-5 2 -4 -3 -1 -7C3 -8 5 -4 4 0C3 3 4 7 1 9C-1 9 -2 9 -3 7Z"/><circle cx="-3" cy="-9" r="1.300"/><circle cx="0" cy="-10.500" r="1.400"/><circle cx="3.500" cy="-10" r="1.500"/>';
  const steps = [[110, 66, 92], [190, 74, 88], [272, 63, 84], [356, 69, 82], [440, 55, 86], [524, 64, 96], [606, 71, 108], [682, 98, 116], [762, 116, 112], [844, 141, 106], [928, 137, 98], [1014, 148, 90], [1098, 131, 84]] as const;
  return `<svg class="road" data-draws viewBox="0 0 1200 190" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path class="tar" d="M0 72${way}"/><path class="pen-line" pathLength="1" style="--i:0" d="M0 40${way.replaceAll(/(\d+) (\d+)/g, (_, x, y) => `${x} ${Number(y) - 32}`)}"/><path class="pen-line" pathLength="1" style="--i:2" d="M0 104${way.replaceAll(/(\d+) (\d+)/g, (_, x, y) => `${x} ${Number(y) + 32}`)}"/>`
    + `<g class="prints">${steps.map(([x, y, turn], i) => `<g class="late" style="--i:${3 + i * 2}"><g transform="translate(${x} ${y}) rotate(${turn}) scale(1.500)">${foot}</g></g>`).join('')}</g></svg>`;
}
