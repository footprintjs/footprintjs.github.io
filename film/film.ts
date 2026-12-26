/** Puts the world together, and draws it at one moment. */
import { Group, PCFShadowMap, Scene, Vector3, WebGLRenderer, type Object3D } from 'three';
import { eye, isHigh, type Rooms } from './eye.ts';
import { redraw, type Act } from './ink.ts';
import { board } from './scene/board.ts';
import { family, type Family } from './scene/family.ts';
import { files } from './scene/files.ts';
import { floor } from './scene/floor.ts';
import { flow } from './scene/flow.ts';
import { logs } from './scene/logs.ts';
import { guess } from './scene/robot.ts';
import { trail } from './scene/trail.ts';
import { MIDDLES } from './isles.ts';
import type { Told } from './script.ts';

/** All that stands on the floor. It needs no screen, so a test can play it. `many`: how many slips the logs have. */
export function parts(to: Object3D, told: Told, many: number): { readonly play: (t: number, clock: number, ink: number, high: boolean) => ReturnType<Family['names']> } {
  const { face, play } = board(to, told);
  const acts = [files(to, told), logs(to, told, many), guess(to, told), flow(to, face, told)];
  /** What has another place in a high window than in a wide one. It is made when a window needs it first: somebody may turn the phone. */
  const places = new Map<boolean, { readonly all: Group; readonly walks: Act; readonly ends: Family }>();
  const placed = (high: boolean) => {
    let here = places.get(high);
    if (!here) {
      const all = new Group();
      to.add(all);
      here = { all, walks: trail(all, high ? MIDDLES.trail.narrow : MIDDLES.trail.wide, told, high), ends: family(all, high) };
      places.set(high, here);
    }
    for (const one of places.values()) one.all.visible = one === here;
    return here;
  };
  return {
    play(t, clock, ink, high) {
      play(t, clock, ink);
      for (const act of acts) act(t, clock);
      const { walks, ends } = placed(high);
      walks(t, clock);
      ends.play(t, clock);
      return ends.names();
    },
  };
}

export interface Name { readonly id: string; readonly x: number; readonly y: number; readonly there: number }
export interface Film {
  resize(width: number, height: number, density: number, rooms: Rooms): void;
  /** Draws a moment, and returns where the names of the libraries are in the window. `ink`: how much of the first drawing the pen has done. */
  draw(t: number, clock: number, ink: number, lean: readonly [number, number]): readonly Name[];
  night(is: boolean): void;
}
/** `small`: whether this is a phone or a window like it. Then it draws a little less. */
export function open(canvas: HTMLCanvasElement, told: Told, small: boolean): Film {
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  const scene = new Scene();
  const ground = floor(scene, small ? 1536 : 2560);
  const { play } = parts(scene, told, small ? 260 : 420);
  const { camera, resize, look } = eye();
  const spot = new Vector3();
  let [wide, tall] = [1, 1];
  let high = small;
  return {
    resize(width, height, density, rooms) {
      [wide, tall] = [width, height];
      high = isHigh(width, height);
      renderer.setPixelRatio(density);
      renderer.setSize(width, height, false);
      resize(width, height, rooms);
    },
    draw(t, clock, ink, lean) {
      redraw(clock);
      const { at, wide: seen } = look(t, clock, lean);
      ground.light(at, seen, camera.position.distanceTo(at));
      const names = play(t, clock, ink, high);
      renderer.render(scene, camera);
      return names.map(({ id, at: [x, y, z], there }) => { spot.set(x, y, z).project(camera); return { id, x: ((spot.x + 1) / 2) * wide, y: ((1 - spot.y) / 2) * tall, there }; });
    },
    night: ground.night,
  };
}
