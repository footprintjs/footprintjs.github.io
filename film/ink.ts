/** What the world of the film is made of: white paper, flat colours, and marker lines around everything. The lines are never quite still, as in a film that somebody draws by hand. */
import {
  BackSide, BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, CapsuleGeometry, CatmullRomCurve3, Color, CylinderGeometry, DataTexture, DoubleSide, ExtrudeGeometry, Group, Mesh,
  MeshBasicMaterial, MeshToonMaterial, NearestFilter, PlaneGeometry, RedFormat, Shape, SphereGeometry, SRGBColorSpace, TorusGeometry, TubeGeometry, Vector3, type Material, type Object3D,
} from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { clamp, ease, win } from './math.ts';
import { ribbons, type Line, type Ribbons, type Spot } from './strokes.ts';

export const INK = '#1d2a5c';
export const [BLUE, RED, GREEN, GOLD, TEAL, WHITE] = ['#2d66d8', '#d8452e', '#14935c', '#ffc83a', '#0c8496', '#ffffff'] as const;
export type V = readonly [x: number, y: number, z: number];
/** Draws one part of the world as it is at a moment. `clock` goes on by itself, for what is never still. */
export type Act = (t: number, clock: number) => void;

/** The lines are drawn again so many times a second. */
const beat = { value: 0 };
export const redraw = (clock: number) => { beat.value = Math.floor(clock * 6.5) % 997; };
const shaky = (material: Material, much: string, name: string) => {
  material.onBeforeCompile = (shader) => {
    shader.uniforms['beat'] = beat;
    shader.vertexShader = `uniform float beat;\n${shader.vertexShader}`.replace('#include <begin_vertex>', `vec3 transformed = position;\n${much}`);
  };
  material.customProgramCacheKey = () => name;
  return material;
};

const steps = new DataTexture(new Uint8Array([150, 214, 255, 255]), 4, 1, RedFormat);
steps.minFilter = steps.magFilter = NearestFilter;
steps.needsUpdate = true;
const paints = new Map<string, MeshToonMaterial>();
/** A flat colour with three steps of light. The same colour is the same material. */
export function paint(color: string): MeshToonMaterial {
  if (!paints.has(color)) paints.set(color, new MeshToonMaterial({ color, gradientMap: steps }));
  return paints.get(color)!;
}
/** A colour of its own, that can change. */
export const own = (color: string) => new MeshToonMaterial({ color, gradientMap: steps });
export const flat = (color: string, more: ConstructorParameters<typeof MeshBasicMaterial>[0] = {}) => new MeshBasicMaterial({ color, side: DoubleSide, ...more });

const outlines = new Map<string, Material>();
const outline = (thick: number, color = INK) => {
  const key = `${thick} ${color}`;
  if (!outlines.has(key)) outlines.set(key, shaky(new MeshBasicMaterial({ color, side: BackSide }), `transformed += normalize(normal) * ${thick.toFixed(4)} * (1. + .42 * sin(dot(position, vec3(5.1, 7.3, 6.2)) + beat * 2.4));`, `outline ${thick}`));
  return outlines.get(key)!;
};
const hulls = new WeakMap<BufferGeometry, BufferGeometry>();
/** The same shape with soft corners for the light, so that the line around it has no gaps. */
function hullOf(shape: BufferGeometry): BufferGeometry {
  if (hulls.has(shape)) return hulls.get(shape)!;
  const bare = new BufferGeometry();
  bare.setAttribute('position', shape.getAttribute('position'));
  if (shape.index) bare.setIndex(shape.index);
  const hull = mergeVertices(bare, 1e-3);
  hull.computeVertexNormals();
  hulls.set(shape, hull);
  return hull;
}

export const put = <O extends Object3D>(to: Object3D, what: O, [x, y, z]: V = [0, 0, 0]): O => {
  what.position.set(x, y, z);
  to.add(what);
  return what;
};
/** How thick the marker line around a thing is. 0 is no line. */
interface Look { readonly line?: number; readonly shadow?: boolean }
export function solid(to: Object3D, shape: BufferGeometry, color: string | Material, at: V = [0, 0, 0], { line = 0.045, shadow = true }: Look = {}): Mesh {
  const mesh = put(to, new Mesh(shape, typeof color === 'string' ? paint(color) : color), at);
  mesh.castShadow = mesh.receiveShadow = shadow;
  if (line) mesh.add(new Mesh(hullOf(shape), outline(line)));
  return mesh;
}

export const ball = (r: number, fine = 24) => new SphereGeometry(r, fine, Math.ceil(fine * 0.7));
export const pill = (r: number, long: number, fine = 14) => new CapsuleGeometry(r, long, 6, fine);
export const rod = (r: number, long: number, { top = r, fine = 14 } = {}) => new CylinderGeometry(top, r, long, fine);
export const ring = (r: number, thick: number, fine = 28) => new TorusGeometry(r, thick, 8, fine);
export const brick = (w: number, h: number, d: number) => new BoxGeometry(w, h, d);
/** A flat shape with rounded corners. */
export function rounded(w: number, h: number, round: number): Shape {
  const r = Math.min(round, w / 2 - 0.001, h / 2 - 0.001);
  const [x, y] = [w / 2 - r, h / 2 - r];
  return new Shape().absarc(x, y, r, 0, Math.PI / 2, false).absarc(-x, y, r, Math.PI / 2, Math.PI, false).absarc(-x, -y, r, Math.PI, Math.PI * 1.5, false).absarc(x, -y, r, Math.PI * 1.5, Math.PI * 2, false);
}
/** A shape cut out of thick card. */
export const cut = (shape: Shape, deep: number, fine = 5) => new ExtrudeGeometry(shape, { depth: deep, bevelEnabled: false, curveSegments: fine }).translate(0, 0, -deep / 2);
export const box = (w: number, h: number, d: number, round = 0.12, fine = 5) => cut(rounded(w, h, round), d, fine);
export const tube = (points: readonly V[], r: number, bits = 40, fine = 8) => new TubeGeometry(new CatmullRomCurve3(points.map((p) => new Vector3(...p)), false, 'catmullrom', 0.5), bits, r, fine);

/** Makes one piece of each colour out of all that stands still in a group. A phone draws a few large things faster than many small ones. */
export function weld<G extends Object3D>(group: G): G {
  group.updateMatrixWorld(true);
  const home = group.matrixWorld.clone().invert();
  const parts = new Map<string, { material: Material; shadow: boolean; shapes: BufferGeometry[] }>();
  const meshes: Mesh[] = [];
  group.traverse((one) => { if (one instanceof Mesh && !(one.material as MeshBasicMaterial).map && !(one.material as MeshBasicMaterial).vertexColors) meshes.push(one); });
  for (const { geometry, material, matrixWorld, castShadow } of meshes) {
    const shape: BufferGeometry = geometry.index ? geometry.toNonIndexed() : geometry.clone();
    for (const name of Object.keys(shape.attributes)) if (name !== 'position' && name !== 'normal') shape.deleteAttribute(name);
    shape.applyMatrix4(matrixWorld).applyMatrix4(home);
    const key = `${(material as Material).id} ${castShadow}`;
    if (!parts.has(key)) parts.set(key, { material: material as Material, shadow: castShadow, shapes: [] });
    parts.get(key)!.shapes.push(shape);
  }
  for (const one of meshes) one.removeFromParent();
  for (const { material, shadow, shapes } of parts.values()) solid(group, mergeGeometries(shapes), material, [0, 0, 0], { line: 0, shadow });
  return group;
}

/** The marker on a surface: `much` says how much of it is drawn. */
export interface Drawing extends Mesh<BufferGeometry, MeshBasicMaterial> { readonly lines: Ribbons }
const shakes = 'transformed.xy += .009 * vec2(sin(dot(position.xy, vec2(6.1, 4.3)) + beat * 2.1), cos(dot(position.xy, vec2(3.7, 7.9)) + beat * 1.7));';
const marker = shaky(new MeshBasicMaterial({ vertexColors: true, side: DoubleSide }), shakes, 'marker') as MeshBasicMaterial;
/** A marker in one colour that can change. */
export const oneInk = (color: string) => shaky(new MeshBasicMaterial({ color, side: DoubleSide }), shakes, 'one ink') as MeshBasicMaterial;
export function drawn(to: Object3D, lines: readonly Line[], at: V = [0, 0, 0], { place, size = 1, ink = marker }: { readonly place?: (spot: Spot) => Spot; readonly size?: number; readonly ink?: MeshBasicMaterial } = {}): Drawing {
  const flat = ribbons(lines, place ?? (([x, y]) => [x * size, -y * size]), size);
  const shape = new BufferGeometry();
  shape.setAttribute('position', new BufferAttribute(flat.position, 3));
  shape.setAttribute('color', new BufferAttribute(flat.color, 3));
  shape.setIndex(new BufferAttribute(flat.index, 1));
  const mesh = put(to, new Mesh(shape, ink), at) as unknown as Drawing & { lines: Ribbons };
  mesh.lines = flat;
  return mesh;
}
export const draws = ({ geometry, lines }: Drawing, much: number) => geometry.setDrawRange(0, lines.upTo(much));

const SANS = "Inter, ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif";
const MONO = "ui-monospace, 'SF Mono', SFMono-Regular, Menlo, Consolas, monospace";
interface Type { readonly color?: string; readonly weight?: number; readonly mono?: boolean; readonly from?: 'left' | 'middle' }
export interface Words extends Mesh<PlaneGeometry, MeshBasicMaterial> { readonly wide: number }
/** Printed words on a plane, for code and values. `high` is the size of the letters in the world. */
export function words(to: Object3D, text: string, high: number, at: V, { color = INK, weight = 700, mono = false, from = 'middle' }: Type = {}): Words {
  const px = 64;
  const canvas = document.createElement('canvas');
  const pen = canvas.getContext('2d')!;
  const font = `${weight} ${px}px ${mono ? MONO : SANS}`;
  pen.font = font;
  canvas.width = Math.ceil(pen.measureText(text).width) + 8;
  canvas.height = Math.ceil(px * 1.4);
  pen.font = font;
  pen.fillStyle = '#ffffff';
  pen.textBaseline = 'middle';
  pen.fillText(text, 4, canvas.height / 2);
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = 8;
  const wide = (canvas.width * high) / px;
  const plane = new PlaneGeometry(wide, (canvas.height * high) / px);
  if (from === 'left') plane.translate(wide / 2, 0, 0);
  const mesh = put(to, new Mesh(plane, new MeshBasicMaterial({ map, color, transparent: true, depthWrite: false })), at) as unknown as Words & { wide: number };
  mesh.wide = wide;
  mesh.renderOrder = 2;
  return mesh;
}
export const fade = (what: { visible: boolean; material: Material }, much: number) => {
  what.visible = much > 0.01;
  what.material.opacity = clamp(much);
};
export const size = (one: Object3D, much: number) => {
  one.visible = much > 0.004;
  one.scale.setScalar(Math.max(0.001, much));
};
/** Something comes with a small jump, and may go again. */
export const pop = (t: number, from: number, until = Infinity, takes = 0.1) => ease.back(win(from, from + takes, t)) * (1 - ease.inOut(win(until - 0.07, until, t)));
/** A sheet that lies on the floor and is folded up, as in a book for children. */
export const unfold = (one: Object3D, much: number) => {
  one.visible = much > 0.01;
  one.rotation.x = -(1 - much) * (Math.PI / 2 - 0.02);
};
export const mixed = (one: Color, a: string, b: string, much: number) => one.set(a).lerp(other.set(b), clamp(much));
const other = new Color();

/** A small sign that turns to the reader: a value of the run. */
export function sign(to: Object3D, text: string, at: V, { high = 0.42, color = INK, back = '#ffffff' } = {}): Group {
  const one = put(to, new Group(), at);
  const word = words(one, text, high, [0, 0, 0.07], { color });
  const [w, h] = [word.wide + high * 0.9, high * 1.75];
  solid(one, box(w, h, 0.08, 0.14), back, [0, 0, 0], { line: 0.035 });
  return one;
}
