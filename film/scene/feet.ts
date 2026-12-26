/** Footprints: two feet that walk along a way, and the prints that they leave. */
import { Euler, Group, InstancedMesh, Matrix4, Quaternion, Shape, Vector3, type BufferGeometry, type Object3D } from 'three';
import { cut, flat, own, put, solid, type V } from '../ink.ts';
import { ease, lerp } from '../math.ts';
import type { Spot } from '../strokes.ts';

/** The sole of a shoe, seen from above. It looks along x, and it is one unit long. */
function sole(side: number): Shape[] {
  const at = (x: number, y: number) => [x, y * side] as const;
  const front = new Shape().moveTo(...at(-0.08, -0.15)).bezierCurveTo(...at(0.12, -0.24), ...at(0.5, -0.24), ...at(0.52, 0.02)).bezierCurveTo(...at(0.52, 0.22), ...at(0.2, 0.24), ...at(-0.08, 0.14));
  front.closePath();
  const heel = new Shape().moveTo(...at(-0.18, -0.13)).bezierCurveTo(...at(-0.55, -0.17), ...at(-0.55, 0.17), ...at(-0.18, 0.13));
  heel.closePath();
  return [front, heel];
}
const flatSole = (side: number, deep: number): BufferGeometry[] => sole(side).map((shape) => cut(shape, deep, 8));

/** One print by itself. It stands upright, and its toes look up. */
export function print(to: Object3D, color: string, large: number, at: V = [0, 0, 0]): Group {
  const one = put(to, new Group(), at);
  for (const shape of flatSole(1, 0.03)) solid(one, shape, flat(color), [0, 0, 0], { line: 0, shadow: false });
  one.rotation.z = Math.PI / 2;
  one.scale.setScalar(large);
  return put(to, new Group().add(one));
}

/** A way through these places, with a spot for each foot. */
export interface Step { readonly at: Spot; readonly turn: number; readonly far: number }
export function stepsAlong(way: readonly Spot[], stride: number, wide = 0.19): { readonly steps: readonly Step[]; readonly long: number; readonly reached: readonly number[] } {
  const reached = [0];
  way.slice(1).forEach(([x, y], i) => reached.push(reached[i]! + Math.hypot(x - way[i]![0], y - way[i]![1])));
  const long = reached.at(-1)!;
  const steps = Array.from({ length: Math.floor(long / stride) + 1 }, (_, k): Step => {
    const far = Math.min(k * stride, long - 0.001);
    const i = Math.max(1, reached.findIndex((each) => each > far));
    const [a, b] = [way[i - 1]!, way[i]!];
    const u = (far - reached[i - 1]!) / (reached[i]! - reached[i - 1]!);
    const turn = Math.atan2(b[1] - a[1], b[0] - a[0]);
    const side = k % 2 ? -wide : wide;
    return { at: [a[0] + (b[0] - a[0]) * u - Math.sin(turn) * side, a[1] + (b[1] - a[1]) * u + Math.cos(turn) * side], turn, far };
  });
  return { steps, long, reached };
}

/** Prints on a flat ground: z is up. Returns what sets how many of them are there, and how far the last ones have come. */
export function prints(to: Object3D, all: readonly Step[], large: number, color: string, up = 0.02): (there: (step: Step, i: number) => number) => void {
  const material = flat(color);
  const sides = [1, -1].flatMap((side, k) => flatSole(side, 0.012).map((shape) => ({ k, mesh: put(to, new InstancedMesh(shape, material, Math.ceil((all.length - k) / 2))) })));
  for (const { mesh } of sides) mesh.frustumCulled = false;
  const [matrix, at, how, size, turned] = [new Matrix4(), new Vector3(), new Quaternion(), new Vector3(), new Euler()];
  return (there) => {
    for (const { mesh, k } of sides) {
      let any = false;
      for (let i = k; i < all.length; i += 2) {
        const much = there(all[i]!, i);
        any ||= much > 0;
        mesh.setMatrixAt((i - k) / 2, matrix.compose(at.set(all[i]!.at[0], all[i]!.at[1], up), how.setFromEuler(turned.set(0, 0, all[i]!.turn)), size.set(large * much, large * much, much ? 1 : 0)));
      }
      mesh.visible = any;
      mesh.instanceMatrix.needsUpdate = true;
    }
  };
}
/** The two feet that walk. */
export function shoes(to: Object3D, large: number, color: string): readonly Group[] {
  const material = own(color);
  return [1, -1].map((side) => {
    const one = put(to, new Group());
    for (const shape of flatSole(side, 0.34)) solid(one, shape, material, [0, 0, 0.17], { line: 0.05 });
    one.scale.setScalar(large);
    return one;
  });
}

export interface Walk {
  readonly long: number;
  /** How far it is to each place of the way. */
  readonly reached: readonly number[];
  /** `far`: how far they have come. `left`: how large the prints are that they left. `size`: how large the feet are. 0 is nobody. */
  readonly play: (far: number, left: number, size: number) => void;
}
/** Two feet that go along a way and leave prints on the ground. They step on the things that `on` tells about, which are `up` high, and leave no prints there. */
export function walker(to: Object3D, way: readonly Spot[], { stride, on, up, color, shoe }: { readonly stride: number; readonly on: (spot: Spot) => boolean; readonly up: number; readonly color: string; readonly shoe: string }): Walk {
  const { steps, long, reached } = stepsAlong(way, stride);
  const ground = steps.map(({ at }) => (on(at) ? up + 0.03 : 0));
  const leaves = prints(to, steps.filter(({ at }) => !on(at)), 0.56, color);
  const feet = shoes(to, 0.6, shoe);
  return {
    long, reached,
    play(far, left, size) {
      const at = far / stride;
      const k = Math.min(steps.length - 1, Math.floor(at));
      const u = Math.min(1, at - k);
      leaves(({ far: mine }) => (mine <= far ? left : 0));
      feet.forEach((foot, side) => {
        foot.visible = size > 0;
        if (!foot.visible) return;
        const stays = k % 2 === side;
        const [a, b] = stays ? [k, k] : [Math.max(0, k - 1), Math.min(steps.length - 1, k + 1)];
        const [from, end] = [steps[a]!, steps[b]!];
        const goes = stays ? 0 : ease.inOut(u);
        let turn = end.turn - from.turn;
        if (turn > Math.PI) turn -= Math.PI * 2; else if (turn < -Math.PI) turn += Math.PI * 2;
        foot.position.set(lerp(from.at[0], end.at[0], goes), lerp(from.at[1], end.at[1], goes), lerp(ground[a]!, ground[b]!, ease.inOut(Math.min(1, goes * 1.5))) + 0.03 + (stays ? 0 : Math.sin(Math.PI * goes) * 0.5));
        foot.rotation.set(0, stays ? 0 : -Math.sin(Math.PI * goes) * 0.35, from.turn + turn * goes);
        foot.scale.setScalar(0.6 * Math.max(0.01, size));
      });
    },
  };
}
