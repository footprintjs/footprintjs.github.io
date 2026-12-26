/** Puts the world together, and draws it at one moment. */
import { PCFShadowMap, Scene, Vector3, WebGLRenderer, type Object3D } from 'three';
import { eye, type Rooms } from './eye.ts';
import { redraw } from './ink.ts';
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

/** All that stands on the floor. It needs no screen, so a test can play it. */
export function parts(to: Object3D, told: Told, { narrow, many }: { readonly narrow: boolean; readonly many: number }): { readonly play: (t: number, clock: number, ink: number) => void; readonly names: Family['names'] } {
  const { face, play } = board(to, told);
  const acts = [files(to, told), logs(to, told, many), guess(to, told), flow(to, face, told), trail(to, narrow ? MIDDLES.trail.narrow : MIDDLES.trail.wide, told, narrow)];
  const { play: roads, names } = family(to, narrow);
  return {
    play(t, clock, ink) {
      play(t, clock, ink);
      for (const act of acts) act(t, clock);
      roads(t, clock);
    },
    names,
  };
}

export interface Name { readonly id: string; readonly x: number; readonly y: number; readonly there: number }
export interface Film {
  resize(width: number, height: number, density: number, rooms: Rooms): void;
  /** Draws a moment, and returns where the names of the libraries are in the window. `ink`: how much of the first drawing the pen has done. */
  draw(t: number, clock: number, ink: number, lean: readonly [number, number]): readonly Name[];
  night(is: boolean): void;
}
export function open(canvas: HTMLCanvasElement, told: Told, narrow: boolean): Film {
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  const scene = new Scene();
  const ground = floor(scene, narrow ? 1536 : 2560);
  const { play, names } = parts(scene, told, { narrow, many: narrow ? 260 : 420 });
  const { camera, resize, look } = eye();
  const spot = new Vector3();
  let [wide, tall] = [1, 1];
  return {
    resize(width, height, density, rooms) {
      [wide, tall] = [width, height];
      renderer.setPixelRatio(density);
      renderer.setSize(width, height, false);
      resize(width, height, rooms);
    },
    draw(t, clock, ink, lean) {
      redraw(clock);
      const { at, wide: seen } = look(t, clock, lean);
      ground.light(at, seen, camera.position.distanceTo(at));
      play(t, clock, ink);
      renderer.render(scene, camera);
      return names().map(({ id, at: [x, y, z], there }) => { spot.set(x, y, z).project(camera); return { id, x: ((spot.x + 1) / 2) * wide, y: ((1 - spot.y) / 2) * tall, there }; });
    },
    night: ground.night,
  };
}
