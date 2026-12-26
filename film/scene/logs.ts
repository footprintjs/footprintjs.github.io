/** The logs: each file writes lines, hundreds of them, and a trace ties the lines of one request together. Then all of them go into the head of the one who reads them. */
import { Color, DynamicDrawUsage, Euler, InstancedMesh, Matrix4, PlaneGeometry, Quaternion, Vector3, CanvasTexture, DoubleSide, MeshLambertMaterial, SRGBColorSpace, Group, type Object3D } from 'three';
import { INK, TEAL, WHITE, box, put, size, solid, tube, words, flat, type Act } from '../ink.ts';
import { clamp, ease, lerp, rng, win } from '../math.ts';
import { FILES_AT, ROBOT_AT, T, type Told } from '../script.ts';

const [LONG, HIGH] = [1.5, 0.42] as const;
function paper(): CanvasTexture {
  const canvas = document.createElement('canvas');
  [canvas.width, canvas.height] = [192, 54];
  const pen = canvas.getContext('2d')!;
  pen.fillStyle = '#ffffff';
  pen.fillRect(0, 0, 192, 54);
  pen.strokeStyle = '#1d2a5c';
  pen.lineWidth = 6;
  pen.strokeRect(1, 1, 190, 52);
  pen.lineCap = 'round';
  pen.lineWidth = 6;
  pen.strokeStyle = '#7f8dbb';
  for (const [y, long] of [[19, 160], [36, 118]] as const) { pen.beginPath(); pen.moveTo(18, y); pen.lineTo(long, y); pen.stroke(); }
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}
/** Where the papers are taken in: just over the head of the robot. */
const MOUTH = new Vector3(ROBOT_AT[0], 5.6, ROBOT_AT[1]);

export function logs(to: Object3D, { state }: Told, many: number): Act {
  const random = rng(7);
  const shape = new PlaneGeometry(LONG, HIGH, 5, 1);
  const place = shape.getAttribute('position');
  for (let i = 0; i < place.count; i += 1) place.setZ(i, (place.getX(i) ** 2) * 0.16); // paper is never quite flat
  shape.computeVertexNormals();
  const slips = put(to, new InstancedMesh(shape, new MeshLambertMaterial({ map: paper(), side: DoubleSide, emissive: '#ffffff', emissiveIntensity: 0.22 }), many));
  slips.instanceMatrix.setUsage(DynamicDrawUsage);
  slips.frustumCulled = false;
  slips.castShadow = slips.receiveShadow = true;
  const [tint, soft] = [new Color(), ['#ffffff', '#ffe08c', '#b4ecca', '#ffc2b0', '#d3c3ff']];
  const each = Array.from({ length: many }, (_, i) => {
    const [x, z, turn] = FILES_AT[i % 4]!;
    const wide = (random() - 0.5) * 4;
    const from = new Vector3(x + Math.cos(turn) * wide, 0.5 + random() * 1.8, z - Math.sin(turn) * wide + 0.25);
    const near = random();
    const end = new Vector3(x + (random() - 0.5) * 11, 0.03 + (i / many) * 0.12, 2.2 + near * near * 11);
    slips.setColorAt(i, tint.set(soft[random() < 0.3 ? 0 : 1 + (i % 4)]!));
    return { from, end, when: T.logs - 0.06 + random() * 0.72, high: 2 + random() * 3.4, turn: random() * Math.PI * 2, spin: (random() - 0.5) * 9, leaves: T.reads - 0.02 + random() * 0.34, rounds: 4.5 + random() * 3.5 };
  });
  const [at, how, large, matrix, angles] = [new Vector3(), new Quaternion(), new Vector3(), new Matrix4(), new Euler()];

  // the four lines of this one request stand out, and one thread goes through them
  const says = ['POST /refunds', `order ${state.order}`, `${state.points} points`, state.answer];
  const spots: readonly (readonly [number, number, number])[] = [[14.3, 1.5, 4.9], [17.6, 2.7, 3.7], [20.4, 1.35, 4.5], [23.4, 2.45, 4.1]];
  const own = says.map((text, i) => {
    const one = put(to, new Group());
    const word = words(one, text, 0.4, [0, 0, 0.06], { mono: true });
    solid(one, box(word.wide + 0.5, 0.78, 0.06, 0.1), WHITE, [0, 0, 0], { line: 0.05 });
    const [x, z] = FILES_AT[[0, 1, 1, 3][i]!]!;
    return { one, from: new Vector3(x, 1.2, z + 0.3), to: new Vector3(...spots[i]!), when: T.logs + 0.06 + i * 0.09 };
  });
  const tie = tube([[11.4, 2.3, 4.2], [12.6, 1.9, 5], ...spots.map(([x, y, z]) => [x, y, z - 0.12] as const), [25.3, 1.7, 4.6], [26, 2.5, 4.4]], 0.075, 150, 8);
  const thread = put(to, solid(new Group(), tie, flat(TEAL), [0, 0, 0], { line: 0 }));
  const bits = tie.index!.count;
  const name = put(to, new Group(), [11.2, 2.4, 4.2]);
  const word = words(name, '1 trace', 0.42, [0, 0, 0.08], { color: '#ffffff' });
  solid(name, box(word.wide + 0.55, 0.8, 0.1, 0.4), TEAL);

  return (t, clock) => {
    slips.visible = t > T.logs - 0.08 && t < T.guesses + 0.12;
    if (slips.visible) {
      each.forEach(({ from, end, when, high, turn, spin, leaves, rounds }, i) => {
        const flies = win(when, when + 0.24, t);
        const u = win(leaves, leaves + 0.3, t);
        if (!flies || u === 1) { slips.setMatrixAt(i, matrix.makeScale(0, 0, 0)); return; }
        const down = ease.out(flies);
        at.set(lerp(from.x, end.x, down), lerp(from.y, end.y, flies) + Math.sin(Math.PI * flies) * high, lerp(from.z, end.z, down));
        const air = 1 - flies;
        angles.set(lerp(-Math.PI / 2, air * spin, Math.min(1, air * 3)), air * spin * 0.7, turn + air * spin);
        let much = 0.35 + 0.65 * Math.min(1, flies * 5);
        if (u) {
          // up and around, nearer and nearer
          const goes = ease.inOut(u);
          const angle = goes * rounds;
          const [dx, dz] = [(at.x - MOUTH.x) * (1 - goes) ** 1.25, (at.z - MOUTH.z) * (1 - goes) ** 0.8];
          at.set(MOUTH.x + dx * Math.cos(angle * goes) - dz * Math.sin(angle * goes), lerp(at.y, MOUTH.y, ease.out(u)) + Math.sin(Math.PI * goes) * 2.6, MOUTH.z + dx * Math.sin(angle * goes) * 0.55 + dz * Math.cos(angle * goes));
          angles.set(angle * 1.7 + i, angle, angle * 0.8);
          much = 1 - ease.in(win(0.7, 1, u)) * 0.85;
        } else if (flies === 1 && i % 9 === 0) angles.y += Math.sin(clock * 1.4 + i) * 0.03;
        slips.setMatrixAt(i, matrix.compose(at, how.setFromEuler(angles), large.setScalar(much)));
      });
      slips.instanceMatrix.needsUpdate = true;
    }
    own.forEach(({ one, from, to: end, when }, i) => {
      const u = ease.out(win(when, when + 0.22, t));
      const eaten = ease.inOut(win(T.reads + 0.02 + i * 0.05, T.reads + 0.32 + i * 0.05, t));
      size(one, Math.min(1, u * 2) * (1 - 0.9 * ease.in(eaten)));
      one.visible &&= eaten < 1;
      if (!one.visible) return;
      one.position.lerpVectors(from, end, u);
      one.position.y += Math.sin(clock * 1.3 + i) * 0.05 + Math.sin(Math.PI * u) * 0.8;
      if (eaten) { one.position.lerp(MOUTH, eaten); one.position.y += Math.sin(Math.PI * eaten) * 2.2; }
      one.rotation.set(0, 0.12 - i * 0.03, Math.sin(clock * 0.9 + i * 2) * 0.02 + eaten * 5);
    });
    const ties = win(T.ties - 0.18, T.ties + 0.16, t);
    const lets = win(T.reads - 0.02, T.reads + 0.1, t);
    thread.visible = ties > 0 && lets < 1;
    const start = Math.floor((bits * lets) / 48) * 48;
    tie.setDrawRange(start, Math.max(0, Math.floor((bits * ease.inOut(ties)) / 48) * 48 - start));
    size(name, ease.back(win(T.ties - 0.24, T.ties - 0.14, t)) * (1 - lets));
    void clamp;
    void INK;
  };
}
