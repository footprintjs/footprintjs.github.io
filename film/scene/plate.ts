/** A sheet that stands behind a scene, with a title and rows on it. It folds up from the floor, and it can turn round. */
import { Group, type Object3D } from 'three';
import { wide as widthOf, written } from '../../pictures/kit/hand.ts';
import { BLUE, INK, box, drawn, put, rod, solid, unfold, weld, words, type V, type Words } from '../ink.ts';
import type { Line } from '../strokes.ts';

export const ROW = 0.53;
const BAND = 0.78;
export interface Plate {
  readonly stand: Group;
  /** Its two sides. The second one is seen when it has turned. */
  readonly sides: readonly [Group, Group];
  /** Where the middle of a row is. */
  readonly rowAt: (i: number) => number;
  readonly title: (side: Group, text: string, color: string) => void;
  /** `up`: how far it is unfolded. `turned`: 0 is the first side, 1 the second. */
  readonly play: (up: number, turned?: number) => void;
}
/** A line of code. The name of a step or of a button has the colour of its block. */
export function code(side: Group, { before, name, after }: { readonly before: string; readonly name: string; readonly after: string }, [x, y, z]: V, high = 0.3): readonly Words[] {
  let from = x;
  return ([[before, '#6a76a4', 500], [name, BLUE, 700], [after, '#6a76a4', 500]] as const).map(([text, color, weight]) => {
    const one = words(side, text, high, [from, y, z], { mono: true, from: 'left', color, weight });
    from += one.wide - high * 0.1;
    return one;
  });
}
export function plate(to: Object3D, at: V, [wide, high]: readonly [number, number]): Plate {
  const stand = put(to, new Group(), at);
  const folds = put(stand, new Group());
  const turns = put(folds, new Group(), [0, high / 2 + 0.95, 0]);
  for (const side of [-1, 1]) solid(folds, rod(0.1, 1), '#c3cce0', [side * 3.1, 0.5, 0]);
  const card = put(turns, new Group());
  solid(card, box(wide, high, 0.14, 0.18), '#ffffff', [0, 0, 0], { line: 0.05 });
  weld(card);
  const [first, second] = [0, Math.PI].map((turn) => { const one = put(turns, new Group()); one.rotation.y = turn; return one; });
  return {
    stand,
    sides: [first!, second!],
    rowAt: (i) => high / 2 - BAND - 0.38 - i * ROW,
    title(side, text, color) {
      solid(side, box(wide - 0.08, BAND, 0.03, 0.15), color, [0, high / 2 - BAND / 2 - 0.04, 0.075], { line: 0, shadow: false });
      drawn(side, written(text, [0, 0]).map(({ d }): Line => ({ d, color: INK, wide: 1.5 })), [-wide / 2 + 0.4 + (widthOf(text) * 0.045) / 2, high / 2 - BAND + 0.21, 0.1], { size: 0.045 });
    },
    play(up, turned = 0) {
      unfold(folds, up);
      turns.rotation.y = -Math.PI * turned;
    },
  };
}
