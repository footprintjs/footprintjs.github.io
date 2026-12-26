/** The pen of the small drawings: boxes, words and arrows from one hand, footprints, and the robot. */
import { along } from '../film/strokes.ts';
import { closed, head, line, written, type Spot } from './kit/hand.ts';
import { helper } from './kit/person.ts';

/** One drawing: each line gets its number, so the pen draws them one after the other. */
export class Pen {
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
export const moved = ([x, y]: Spot, inner: string, scale = 1) => `<g transform="translate(${x} ${y})${scale === 1 ? '' : ` scale(${scale})`}">${inner}</g>`;
export const robot = (at: Spot, scale = 2) => moved(at, `<ellipse cy="21" rx="14" ry="4" class="ground"/>${helper()}`, scale);

/** The print of one foot. It looks up. */
export const FOOT = '<path d="M-3 7C-5 2 -4 -3 -1 -7C3 -8 5 -4 4 0C3 3 4 7 1 9C-1 9 -2 9 -3 7Z"/><circle cx="-3" cy="-9" r="1.300"/><circle cx="0" cy="-10.500" r="1.400"/><circle cx="3.500" cy="-10" r="1.500"/>';
/** Where the prints along a way are, left and right in turns, and how far each foot is turned. */
export function stepsOn(way: string, gap: number): { readonly at: Spot; readonly turn: number; readonly left: boolean }[] {
  const points = along(way, 24).flat();
  const steps: { at: Spot; turn: number; left: boolean }[] = [];
  let walked = gap / 2;
  points.slice(1).forEach(([x, y], i) => {
    const [a, b] = points[i]!;
    const long = Math.hypot(x - a, y - b);
    for (; walked < long; walked += gap) {
      const turn = Math.atan2(y - b, x - a);
      const left = steps.length % 2 === 0;
      const side = left ? -4.5 : 4.5;
      steps.push({ at: [a + ((x - a) * walked) / long - Math.sin(turn) * side, b + ((y - b) * walked) / long + Math.cos(turn) * side], turn: Math.round((turn * 180) / Math.PI + 90), left });
    }
    walked -= long;
  });
  return steps;
}
/** Prints along a way. They come when the pen is at `from`, one after the other. */
export function prints(way: string, { kind, from, gap = 17, large = 0.86, every = 1 }: { readonly kind: 'you' | 'agent' | 'run'; readonly from: number; readonly gap?: number; readonly large?: number; readonly every?: number }): string {
  const feet = stepsOn(way, gap).map(({ at, turn, left }, i) => `<g class="late" style="--i:${(from + i * every).toFixed(1)}"><g transform="translate(${at.map((n) => n.toFixed(1)).join(' ')}) rotate(${turn}) scale(${left ? -large : large} ${large})">${FOOT}</g></g>`);
  return `<g class="feet ${kind}">${feet.join('')}</g>`;
}
