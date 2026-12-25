/** What the pictures of Blueprint and Smallbusiness are built from: drawings on the sides of a block, and roofs. A house is drawn at the place [0, 0]. */
import { Block, seen, type At, type Moves, type World } from '../kit/iso.ts';

const still: Moves = () => '';
const move = (at: At, inner: string) => { const [x, y] = seen(at); return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})">${inner}</g>`; };

/** The four sides of a block in one colour: light above, darker at the sides. */
export const painted = (world: World, [top, left, right, edge]: readonly [string, string, string, string]): World => ({ ...world, top, left, right, edge });

/** A block with nothing on it that moves. */
export const box = (at: At, size: { readonly w: number; readonly d: number; readonly h: number }, world: World): string => move(at, new Block([0, 0], '', { ...size, world }).draw(still));

/** Drawings on the two sides that can be seen. Their [0, 0] is the lower left corner of the side, and up is minus. */
export const leftSide = ([x, y, z = 0]: At, w: number, d: number, inner: string): string => move([x - w / 2, y + d / 2, z], `<g transform="matrix(.866 .5 0 1 0 0)">${inner}</g>`);
export const rightSide = ([x, y, z = 0]: At, w: number, d: number, inner: string): string => move([x + w / 2, y + d / 2, z], `<g transform="matrix(.866 -.5 0 1 0 0)">${inner}</g>`);

/** A roof that comes to a point over a square of this width. */
export function roof(wide: number, high: number, [left, right]: readonly [string, string]): string {
  const r = wide / 2;
  const [a, b, c] = [seen([-r, r]), seen([r, r]), seen([r, -r])].map((p) => p.map((n) => n.toFixed(1)).join(' '));
  return `<path d="M${a}L${b}L0 ${-high}Z" fill="${left}"/><path d="M${b}L${c}L0 ${-high}Z" fill="${right}"/>`;
}
