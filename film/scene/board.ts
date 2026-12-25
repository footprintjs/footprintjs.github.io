/** The whiteboard with the drawing of the business steps. It stands there, it is empty while the steps are in the files, and then it lies down and is the floor of the flow. */
import { Group, type Object3D } from 'three';
import { BLUE, GREEN, INK, RED, WHITE, brick, draws, drawn, box, flat, put, ring, rod, size, solid, weld } from '../ink.ts';
import { ease, lerp, win } from '../math.ts';
import { T, type Told } from '../script.ts';
import type { Line, Spot } from '../strokes.ts';

/** How large a unit of the drawing is in the world, and its middle. */
export const UNIT = 1 / 46;
const MIDDLE = [152, 119] as const;
export const onBoard = ([u, v]: Spot): Spot => [(u - MIDDLE[0]) * UNIT, (MIDDLE[1] - v) * UNIT];
export const [WIDE, HIGH] = [10.7, 7.7] as const;
/** How high its middle is while it stands. */
export const STANDS = 4.75;
const COLOURS: Readonly<Record<string, string>> = { 'way-ink': BLUE, 'asks-ink': RED, 'no-ink': RED, 'yes-ink': GREEN };
export const lineOf = ({ d, kind }: { readonly d: string; readonly kind: string }): Line => ({ d, color: COLOURS[kind.split(' ')[1]!] ?? INK, wide: kind.includes(' ') ? 3.2 : 3 });

/** A marker pen. Its tip is at [0, 0, 0], and it points down. */
export function pen(to: Object3D, color: string): Group {
  const one = put(to, new Group());
  const parts = put(one, new Group());
  solid(parts, rod(0.05, 0.22, { top: 0.11 }), '#0e1533', [0, 0.11, 0], { line: 0.02 });
  solid(parts, rod(0.17, 0.3, { top: 0.2 }), color, [0, 0.36, 0]);
  solid(parts, rod(0.2, 1.5), WHITE, [0, 1.25, 0]);
  solid(parts, rod(0.205, 0.55), color, [0, 1.35, 0], { line: 0 });
  solid(parts, rod(0.2, 0.22), color, [0, 2.1, 0]);
  weld(parts);
  return one;
}

export interface Board {
  /** What lies on the board goes on this. Its third direction is away from the board. */
  readonly face: Group;
  /** `ink`: how much of it is drawn by the clock, whether somebody scrolls or not. */
  readonly play: (t: number, clock: number, ink: number) => void;
}
export function board(to: Object3D, { marks }: Told): Board {
  const all = put(to, new Group());
  const stand = put(all, new Group());
  for (const side of [-1, 1]) {
    solid(stand, rod(0.12, 9.2), '#c3cce0', [side * (WIDE / 2 - 0.7), 4.7, -0.5]);
    solid(stand, box(0.3, 3.2, 0.3, 0.14), '#c3cce0', [side * (WIDE / 2 - 0.7), 0.42, -0.2]).rotation.x = Math.PI / 2;
    for (const z of [-1.6, 1.2]) solid(stand, ring(0.13, 0.09, 16), '#46527e', [side * (WIDE / 2 - 0.7), 0.2, z]).rotation.y = Math.PI / 2;
  }
  weld(stand);
  // it turns around its lower edge
  const hinge = put(all, new Group());
  const face = put(hinge, new Group(), [0, HIGH / 2, 0]);
  const panel = put(face, new Group());
  solid(panel, box(WIDE + 0.5, HIGH + 0.5, 0.26, 0.42), '#aebbd8', [0, 0, -0.17]);
  solid(panel, box(WIDE, HIGH, 0.08, 0.2), WHITE, [0, 0, -0.04], { line: 0.02 });
  weld(panel);
  const shelf = put(face, new Group(), [0, -HIGH / 2 - 0.3, 0.32]);
  solid(shelf, brick(6.6, 0.12, 0.6), '#aebbd8');
  [RED, GREEN, BLUE].forEach((color, i) => { const one = pen(shelf, color); one.rotation.z = Math.PI / 2; one.position.set(-0.4 - i * 0.05 + (i - 1) * 2.05, 0.24, (i - 1) * 0.12); one.scale.setScalar(0.72); });
  solid(shelf, box(0.9, 0.34, 0.4, 0.08), '#33436b', [2.75, 0.23, 0]);
  weld(shelf);

  const lines = marks.map(lineOf);
  const ink = drawn(face, lines, [0, 0, 0.02], { place: onBoard, size: UNIT });
  // what a sponge leaves
  const trace = put(face, ink.clone(false), [0, 0, 0.012]);
  trace.material = flat('#dfe6f5') as typeof ink.material;
  trace.geometry = ink.geometry.clone();
  const paper = put(face, new Group(), [...onBoard([-6, 216]), 0]);
  solid(paper, brick(2.05, 1.7, 0.02), '#ffe07a', [0, 0, -0.002], { line: 0.02 });
  paper.rotation.z = 0.04;
  const hand = pen(face, INK);
  const written = marks.filter(({ of }) => of !== 'note').length / marks.length;

  return {
    face,
    play(t, clock, byItself) {
      const again = win(T.back - 0.02, T.lies - 0.02, t);
      const much = t < 2 ? byItself : again;
      const away = t > T.cut && t < T.back - 0.02;
      ink.visible = !away;
      trace.visible = away || (t > 2 && again < 1);
      draws(ink, much);
      size(paper, t < T.cut ? ease.back(win(written, written + 0.03, byItself)) : t < 2 ? 0 : ease.back(win(0.86, 0.98, again)));
      const draw = much > 0 && much < 1 && (t < T.cut || t > 2);
      hand.visible = draw;
      if (draw) {
        const { x, y, up } = ink.lines.pen(much);
        hand.position.set(x, y, up ? 0.5 : 0.03);
        hand.rotation.set(1.02 + Math.sin(clock * 9) * 0.03, 0, -0.62);
      }
      // it leaves its stand, and lies down on the floor
      const lies = ease.inOut(win(T.lies, T.down, t));
      hinge.position.set(0, lerp(STANDS - HIGH / 2, 0.3, lies), lerp(0, HIGH / 2, lies));
      hinge.rotation.x = (-Math.PI / 2) * lies;
      size(stand, 1 - win(T.lies - 0.02, T.lies + 0.1, t));
      shelf.scale.setScalar(Math.max(0.001, 1 - win(T.lies + 0.02, T.lies + 0.14, t)));
      // it makes room for the screen, and comes back at the end
      size(all, t > T.away ? 0.62 * ease.inOut(win(T.away, T.there - 0.1, t)) : 1 - ease.inOut(win(T.goes, T.shown, t)));
    },
  };
}
