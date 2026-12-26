/** Where the eye is at each moment, and how it keeps the picture clear of the words. */
import { MathUtils, PerspectiveCamera, Vector3 } from 'three';
import { clamp, ease, lerp, win } from './math.ts';
import { MIDDLES } from './isles.ts';
import { T } from './script.ts';

/** When, the place it looks at, how much around it has to be seen (across and up), how high above the ground and how far around to the right it is, in degrees. */
export type Shot = readonly [when: number, x: number, y: number, z: number, wide: number, tall: number, high: number, around: number];
export const WIDE: readonly Shot[] = [
  [0, 0, 4.7, 0, 11.8, 9.6, 3, -15], [0.42, 0, 4.7, 0, 11.6, 9.4, 3, -9],
  [0.78, 9, 4, 0, 18, 9.5, 9, -14], [1.1, 18.9, 2.7, 0, 21.4, 9, 14, -7], [1.52, 19, 2.6, 0.4, 21.4, 9, 14, 4],
  [2.0, 18.8, 2.1, 2.4, 18.5, 8.6, 17, 9], [2.6, 19, 2.2, 3.2, 16.2, 8.2, 13, 13],
  [3.0, 38.6, 3.6, 0, 17, 10.5, 9, 14], [3.62, 40.1, 3.5, 0, 14.6, 9.2, 6, 3],
  [3.8, 24, 3.6, 1, 24, 13, 14, -2], [4.0, 1, 4.6, 0, 13, 9.6, 6, -4], [4.16, 0, 4.7, 0, 11.4, 9.2, 5, -4],
  [4.46, 0.3, 1.9, -1.4, 15.2, 11.4, 35, -20], [4.86, 0.4, 1.9, -1.4, 15.2, 11.4, 35, -21], [5.6, 0.4, 1.9, -1.2, 14.6, 11, 32, -11],
  [5.86, 4.4, 1.7, 2.6, 8.2, 6.2, 22, 10], [6.12, 3.2, 1.4, 0.6, 7.6, 5.8, 27, 2], [6.34, 0.2, 1.2, -1.6, 7.6, 5.8, 29, -14], [6.52, 0.6, 1.8, -1.2, 15.4, 11.4, 36, -18],
  [6.96, 14.1, 1.6, 0.9, 17.8, 10.4, 34, 12], [7.5, 14.1, 1.6, 0.9, 17.6, 10.2, 34, 6], [7.94, 14.1, 1.6, 0.9, 17.6, 10.2, 34, 1],
  // one button from near
  [8.34, 11.8, 1.25, 3.3, 11, 9.5, 30, -7], [8.94, 11.8, 1.25, 3.3, 10.8, 9.4, 30, -3], [9.22, 11.95, 2.5, 2.3, 12, 13.2, 26, -1], [10.2, 11.95, 2.5, 2.3, 12, 13.2, 26, 3],
  [10.5, 11.85, 1.4, 4.6, 13.8, 11.4, 30, 2], [11.4, 11.85, 1.4, 4.6, 13.6, 11.3, 30, -2],
  [11.72, 14, 1.7, -0.3, 17.6, 11.4, 33, -4], [12.2, 14.1, 1.7, -0.3, 18, 11.4, 32, -1], [12.82, 14.2, 1.7, -0.3, 18.4, 11.4, 32, 5],
  [13.1, 14.1, 1.6, 0, 18, 11.2, 34, 3], [13.64, 14, 1.6, -0.3, 18.4, 11.6, 36, -2],
  [14.04, 17.15, 1.1, 1.6, 4, 3.3, 50, -7], [14.48, 17.15, 1.1, 1.6, 3.8, 3.15, 48, 2], [14.74, 17.1, 1.1, 1.6, 3.9, 3.2, 48, 4], [15.06, 13.9, 1.6, -0.3, 18.2, 11.6, 37, 4], [15.28, 13.9, 1.6, -0.3, 18.4, 11.6, 37, 1],
  [15.74, 3.2, 0.6, 1.2, 34.4, 26.6, 47, -9], [16.08, 3.2, 0.6, 1.2, 33.8, 26, 46, 0],
];
/** Where the trail lies in a high window: below the flow. */
const LOW = MIDDLES.trail.narrow[1];
/** A window that is higher than wide goes along with things, where a wide one can look at all of them. */
export const NARROW: readonly Shot[] = [
  [0, 0, 4.5, 0, 11.6, 9.8, 3, -12], [0.42, 0, 4.5, 0, 11, 9.4, 3, -7],
  [0.78, 8, 3.8, 0, 13, 10, 10, -14], [1.08, 13.6, 2.7, 0, 10.9, 8.6, 13, 4], [1.5, 24.3, 2.7, 0, 10.9, 8.6, 13, -4],
  [2.0, 20.5, 2.2, 2.4, 11.5, 9.4, 16, 5], [2.6, 17.6, 2.1, 3.4, 10.6, 9.4, 13, 9],
  [3.0, 37.4, 4.2, 0, 10.5, 11, 8, 10], [3.34, 41, 3.6, 0, 10.4, 10, 6, -4], [3.64, 40, 4, 0, 12.2, 10.4, 6, 0],
  [3.8, 24, 4, 1, 16, 14, 14, -2], [4.0, 1, 4.5, 0, 12, 10, 6, -4], [4.16, 0, 4.5, 0, 11.4, 9.6, 5, -4],
  [4.46, 0, 1.9, -1.4, 12, 13, 38, -10], [4.86, 0, 1.9, -1.4, 11.8, 12.6, 38, -12], [5.6, 0, 1.9, -1.2, 11.8, 12.6, 36, -6],
  [5.86, 4.35, 1.9, 2.6, 8.2, 8.4, 24, 6], [6.12, 2.9, 1.4, 0.6, 7, 7, 29, 2], [6.34, 0, 1.2, -1.6, 7, 7, 31, -12], [6.52, 0, 1.6, -0.9, 11.8, 12.4, 40, -14],
  [6.96, 0.2, 1.6, LOW + 3.4, 11.9, 10.4, 38, 8], [7.5, 0.2, 1.6, LOW + 3.4, 11.8, 10.4, 38, 4], [7.94, 0.2, 1.6, LOW + 3.4, 11.8, 10.4, 38, 1],
  [8.34, -2.15, 1.4, LOW + 3, 9.5, 8.6, 30, -7], [8.94, -2.15, 1.4, LOW + 3, 9.3, 8.5, 30, -3], [9.22, -2.1, 3.6, LOW + 4.5, 9.1, 11.4, 26, -1], [10.2, -2.1, 3.6, LOW + 4.5, 9.1, 11.4, 26, 3],
  // both stand near the eye here, so it looks at the place where they are: how much is seen there is the same in every window
  [10.5, -2.1, 3.4, LOW + 7.8, 9.4, 9.6, 30, 2], [11.4, -2.1, 3.4, LOW + 7.8, 9.3, 9.5, 30, -2],
  [11.72, 0.2, 1.6, LOW + 1.8, 12, 12.8, 38, -3], [12.2, 0.2, 1.6, LOW + 1.8, 12.2, 12.8, 38, -1], [12.82, 0.2, 1.6, LOW + 1.8, 12.2, 12.8, 38, 3],
  [13.1, 0.2, 1.6, LOW + 1.9, 12, 12.6, 39, 2], [13.64, 0.2, 1.6, LOW + 1.8, 12.2, 12.8, 40, -1],
  [14.04, 3.15, 1.1, LOW + 1.4, 3.15, 3.1, 51, -6], [14.48, 3.15, 1.1, LOW + 1.4, 3, 2.9, 49, 2], [14.74, 3.1, 1.1, LOW + 1.4, 3.1, 3, 49, 3], [15.06, 0.2, 1.6, LOW + 1.8, 12.2, 12.8, 41, 3], [15.28, 0.2, 1.6, LOW + 1.8, 12.3, 12.8, 41, 1],
  [15.74, 0, 0.3, 7.6, 20.6, 34.4, 54, -5], [16.08, 0, 0.3, 7.6, 20, 33.8, 53, 0],
];

/** One value of a list of shots. It goes through all of them without a stop, never further than the next one, and rests where two are the same. */
export function glide(keys: readonly (readonly number[])[], at: number, which: number): number {
  const n = keys.findIndex(([when]) => when! > at);
  if (n === 0) return keys[0]![which]!;
  if (n < 0) return keys.at(-1)![which]!;
  const step = (i: number) => (i < 0 || i >= keys.length - 1 ? 0 : (keys[i + 1]![which]! - keys[i]![which]!) / (keys[i + 1]![0]! - keys[i]![0]!));
  const pace = (i: number) => { const [a, b] = [step(i - 1), step(i)]; return a * b <= 0 ? 0 : (2 * a * b) / (a + b); };
  const [a, b] = [keys[n - 1]!, keys[n]!];
  const long = b[0]! - a[0]!;
  const u = (at - a[0]!) / long;
  const [u2, u3] = [u * u, u * u * u];
  return (2 * u3 - 3 * u2 + 1) * a[which]! + (u3 - 2 * u2 + u) * long * pace(n - 1) + (3 * u2 - 2 * u3) * b[which]! + (u3 - u2) * long * pace(n);
}

/** The part of the window that the words leave free, in pixels. */
export interface Room { readonly x: number; readonly y: number; readonly wide: number; readonly tall: number }
/** At the beginning, while the story goes on, and at the end. */
export type Rooms = readonly [first: Room, later: Room, last: Room];
export interface Eye {
  readonly camera: PerspectiveCamera;
  resize(width: number, height: number, rooms: Rooms): void;
  /**
   * Goes to its place, and returns what it looks at and how much is seen there. `lean` is where the mouse is, from -1 to 1.
   * `high`: the story is told for a high window, so the trail lies below the flow and not beside it. The things stand where it says.
   */
  look(t: number, clock: number, lean: readonly [number, number]): { readonly at: Vector3; readonly wide: number; readonly high: boolean };
}
const OPEN = 32;
export function eye(): Eye {
  const camera = new PerspectiveCamera(OPEN, 1, 0.5, 260);
  const at = new Vector3();
  let [width, height] = [1, 1];
  const any: Room = { x: 0, y: 0, wide: 1, tall: 1 };
  let rooms: Rooms = [any, any, any];
  return {
    camera,
    resize(w, h, all) {
      [width, height, rooms] = [w, h, all];
      camera.aspect = w / h;
    },
    look(t, clock, [right, up]) {
      const high = width <= height;
      const keys = high ? NARROW : WIDE;
      const value = (which: number) => glide(keys, t, which);
      const [goes, ends] = [ease.inOut(win(0.4, 0.75, t)), ease.inOut(win(T.away, T.there, t))];
      const room = (name: keyof Room) => lerp(lerp(rooms[0][name], rooms[1][name], goes), rooms[2][name], ends);
      const half = Math.tan(MathUtils.degToRad(OPEN / 2));
      const [wide, tall] = [value(4), value(5)];
      const far = Math.max((tall / 2 / half) * (height / room('tall')), (wide / 2 / half) * (height / room('wide')));
      const above = MathUtils.degToRad(clamp(value(6) + Math.sin(clock * 0.31) * 0.35 - up * 1.6, 1, 88));
      const around = MathUtils.degToRad(value(7) + Math.sin(clock * 0.23) * 0.5 + right * 3);
      at.set(value(1), value(2), value(3));
      camera.position.set(at.x + Math.sin(around) * Math.cos(above) * far, at.y + Math.sin(above) * far, at.z + Math.cos(around) * Math.cos(above) * far);
      camera.lookAt(at);
      camera.setViewOffset(width, height, width / 2 - (room('x') + room('wide') / 2), height / 2 - (room('y') + room('tall') / 2), width, height);
      return { at, wide: Math.max(wide, tall), high };
    },
  };
}
