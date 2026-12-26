/** The endless whiteboard that everything stands on, its light, and how it looks by day and by night. */
import { CanvasTexture, Color, DirectionalLight, Fog, HemisphereLight, Mesh, MeshBasicMaterial, PlaneGeometry, RepeatWrapping, ShadowMaterial, SRGBColorSpace, type Scene, type Vector3 } from 'three';
import { oneInk } from '../ink.ts';
import { lerp, win } from '../math.ts';

/** The colours of the page, by day and by night: the paper, its dots, what is drawn on the floor, and a road. */
const DAY = { paper: '#f7f9fd', dots: '#bccdf3', ink: '#1d2a5c', road: '#e4ebf9', dash: '#e6a700', shade: 0.17, sky: '#ffffff', ground: '#cfdaf6' } as const;
const NIGHT = { paper: '#111a36', dots: '#34457c', ink: '#dfe7ff', road: '#1f2e60', dash: '#ffc83a', shade: 0.5, sky: '#e9eeff', ground: '#8d9fd8' } as const;
/** What lies on the floor and changes with the page. */
export const FLOOR = { ink: oneInk(DAY.ink), road: oneInk(DAY.road), dash: oneInk(DAY.dash) } as const;

function dots(): CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const pen = canvas.getContext('2d')!;
  pen.fillStyle = '#ffffff';
  pen.beginPath();
  pen.arc(64, 64, 7, 0, Math.PI * 2);
  pen.fill();
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  map.wrapS = map.wrapT = RepeatWrapping;
  map.repeat.set(320, 320);
  map.anisotropy = 8;
  return map;
}

export interface Floor {
  night(is: boolean): void;
  /** The light goes along with what is looked at. */
  light(at: Vector3, wide: number, far: number): void;
}
export function floor(scene: Scene, fine: number): Floor {
  const lies = (material: MeshBasicMaterial | ShadowMaterial, y: number, order: number) => {
    const one = new Mesh(new PlaneGeometry(260, 260).rotateX(-Math.PI / 2), material);
    one.position.set(16, y, 0);
    one.renderOrder = order;
    scene.add(one);
    return one;
  };
  const dotted = new MeshBasicMaterial({ map: dots(), transparent: true, depthWrite: false });
  lies(dotted, 0, -3);
  const shade = new ShadowMaterial({ color: '#0e1a4a', opacity: DAY.shade, depthWrite: false });
  lies(shade, 0.012, -1).receiveShadow = true;

  const sun = new DirectionalLight('#ffffff', 1.42);
  sun.castShadow = true;
  sun.shadow.mapSize.set(fine, fine);
  sun.shadow.radius = 2.2;
  sun.shadow.normalBias = 0.06;
  sun.shadow.bias = -0.0004;
  const air = new HemisphereLight(DAY.sky, DAY.ground, 1.78);
  scene.add(sun, sun.target, air);
  const haze = new Fog(DAY.paper, 40, 120);
  scene.fog = haze;
  scene.background = new Color(DAY.paper);
  return {
    night(is) {
      const now = is ? NIGHT : DAY;
      (scene.background as Color).set(now.paper);
      haze.color.set(now.paper);
      dotted.color.set(now.dots);
      shade.opacity = now.shade;
      shade.color.set(is ? '#040818' : '#0e1a4a');
      air.color.set(now.sky);
      air.groundColor.set(now.ground);
      FLOOR.ink.color.set(now.ink);
      FLOOR.road.color.set(now.road);
      FLOOR.dash.color.set(now.dash);
    },
    light(at, wide, far) {
      // when it looks into a small thing, its shadows are finer
      const all = Math.max(lerp(5.5, 11, win(3.4, 7, wide)), wide * 0.78);
      Object.assign(sun.shadow.camera, { left: -all, right: all, top: all, bottom: -all, near: 1, far: 90 });
      sun.shadow.camera.updateProjectionMatrix();
      sun.target.position.copy(at).setY(0);
      sun.position.set(at.x - 13, 30, at.z + 19);
      haze.near = far * 1.15;
      haze.far = far * 3.1;
    },
  };
}
