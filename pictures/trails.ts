/** Drawings about the two patterns: work that has a plan and work that has none, and what both are made for. */
import { closed, line, type Spot } from './kit/hand.ts';
import { FOOT, Pen, prints, robot } from './pen.ts';
import { BESIDE, SESSION } from './session.ts';

/** Somebody knows the way: the steps are drawn first, and the prints follow them. */
export function planned(): string {
  const pen = new Pen();
  const at: readonly Spot[] = [[54, 84], [184, 84], [310, 84], [310, 196]];
  ['Order', 'Price', 'Ok?', 'Pay'].forEach((name, i) => {
    const [x, y] = at[i]!;
    if (i) { const [a, b] = at[i - 1]!; if (b === y) pen.arrow([a + (i === 3 ? 52 : 46), b], [x - (i === 2 ? 54 : 46), y]); else pen.arrow([a, b + 40], [x, y - 32]); }
    if (name === 'Ok?') { const corners = closed([[x, y - 36], [x + 50, y], [x, y + 36], [x - 50, y]], 4); pen.draw(line(corners, 24), 'asks').words(name, [x, y + 7], 1.4); } else pen.box([x, y], 42, 28).words(name, [x, y + 7], 1.4);
  });
  // the other answer goes to its own step
  pen.arrow([268, 106], [216, 164]).box([184, 196], 42, 28).words('Say no', [184, 203], 1.3);
  return pen.put(prints('M12 30L340 30C366 30 380 40 380 66L380 206C380 232 372 240 350 240L286 240', { kind: 'run', from: 14, gap: 21, every: 0.8 })).done([400, 264], 'A small flowchart: order, price, a decision, and then pay or say no. Footprints follow its arrows from step to step.');
}

/** The buttons of the recorded session, and where they are in the drawing. */
const PLACES: Readonly<Record<string, Spot>> = { 'open-order': [98, 92], 'see-photos': [286, 82], 'write-note': [112, 196], 'send-voucher': [282, 188] };
/** Nobody knows the way: the buttons are there, and the prints show where a person and an agent went. */
export function wandering(): string {
  const pen = new Pen().box([200, 132], 190, 122).draw('M12 42H388');
  pen.put('<circle cx="28" cy="26" r="5" class="light red"/><circle cx="46" cy="26" r="5" class="light gold"/><circle cx="64" cy="26" r="5" class="light green"/>');
  for (const [id, name] of Object.entries(SESSION.buttons)) {
    const [x, y] = PLACES[id]!;
    pen.box([x, y], 48, 27);
    name.split(' ').forEach((word, i) => pen.words(word, [x, y - 4 + i * 18], 1.12));
  }
  pen.put(prints('M30 238C22 190 24 140 44 104', { kind: 'you', from: 16, gap: 19 }) + prints('M152 100C190 128 196 60 232 78', { kind: 'you', from: 22, gap: 19 }) + prints('M340 92C372 130 330 146 268 138C210 132 236 190 168 198', { kind: 'you', from: 27, gap: 19 }), false);
  return pen.put(prints('M374 246C378 214 366 200 336 192', { kind: 'agent', from: 38, gap: 19 })).done([400, 264], 'The window of an app with four buttons: open order, see photos, write note, send voucher. Blue footprints wander from one to another, and red ones come from the other side to the last button.');
}

/** One button from near. In blue and black: the app as it was, where a click runs your function. In yellow: the three things that come beside it, with the numbers of the code below the drawing. */
export function beside(): string {
  const { button, runs } = BESIDE;
  const name = SESSION.buttons[button]!;
  const code = (text: string, [x, y]: Spot, kind: string) => `<text class="code-name ${kind}" x="${x}" y="${y}" text-anchor="middle">${text}</text>`;
  const ring = (n: number, [x, y]: Spot) => `<circle class="ring" cx="${x}" cy="${y}" r="10.500"/><text class="number" x="${x}" y="${y + 4.7}">${n}</text>`;
  const pen = new Pen().box([238, 78], 148, 64).draw('M92 38H384');
  pen.put('<circle cx="106" cy="26" r="5" class="light red"/><circle cx="122" cy="26" r="5" class="light gold"/><circle cx="138" cy="26" r="5" class="light green"/>');
  // the app as it was
  pen.box([172, 90], 46, 27, 'way');
  name.split(' ').forEach((word, i) => pen.words(word, [172, 86 + i * 18], 1.12));
  pen.arrow([172, 120], [172, 187]).box([172, 218], 70, 27, 'way').put(code(`${runs}()`, [172, 223], 'mine'), true).words('your function', [172, 264], 1.1);
  // a name, and the same function under it
  pen.put('<path class="tag" d="M246 76H368V104H246L233 95V85Z"/><circle class="hole" cx="246" cy="90" r="3.500"/>', true).put(code(button, [310, 95], 'named'), true);
  pen.draw('M286 105C290 172 284 214 246 219M257 211L245 219L258 226', 'new');
  // somebody who listens and takes notes
  pen.put('<path class="tag" d="M46 84L58 84L82 68V112L58 96L46 96Z"/>', true).draw('M94 80C99 86 99 94 94 100M105 74C113 84 113 96 105 106', 'new').draw('M52 97V155', 'new');
  pen.box([44, 200], 36, 43).draw('M15 174H73', 'new').draw('M36 194h30', 'way').draw('M36 219h24', 'asks');
  pen.put(print([22, 195], 90, 'you', 24, 0.95) + print([22, 220], 90, 'agent', 25, 0.95));
  // both ways in: the arrow of a mouse, and an agent
  pen.put('<path class="mouse" d="M196 98L196 124L202.500 118.500L207 128L212 125.500L207.500 116.500L216 116Z"/>', true);
  pen.put(robot([350, 226], 1.55)).draw('M350 182C352 160 350 136 344 114M336 122L344 112L352 121', 'asks');
  pen.put(ring(1, [368, 74]) + ring(2, [300, 168]) + ring(3, [32, 74]), true);
  return pen.done([400, 276], `The window of an app with the button ${name}. From the button an arrow goes to your function, ${runs}. Three yellow things are beside it: a tag with the name ${button}, a line from the tag to the same function, and a horn that listens and takes notes: a print of a person and one of an agent. The arrow of a mouse is on the button, and a robot points at the tag.`);
}

const print = ([x, y]: Spot, turn: number, kind: string, from: number, large = 1.2) => `<g class="feet ${kind}"><g class="late" style="--i:${from}"><g transform="translate(${x} ${y}) rotate(${turn}) scale(${large})">${FOOT}</g></g></g>`;
/** What both patterns are made for. */
export const FOR: Readonly<Record<string, () => string>> = {
  understand: () => new Pen().put(robot([34, 66], 1.5)).arrow([64, 62], [82, 62]).box([116, 30], 25, 14).box([116, 66], 25, 14).box([116, 102], 25, 14).draw('M102 30h28M102 66h22M102 102h26', 'way').done([150, 122], 'A robot reads three boxes, one below the other.'),
  build: () => new Pen().box([36, 40], 26, 18).arrow([65, 40], [84, 40]).box([114, 40], 26, 18, 'good').draw('M114 31V49M105 40H123', 'good').box([36, 92], 26, 18).box([114, 92], 26, 18).draw('M26 40h20M26 92h20M104 92h20', 'way').done([150, 122], 'A new box with a plus sign comes to three others.'),
  debug: () => new Pen().draw('M20 96H132', 'faint').put(print([28, 72], 90, 'run', 1) + print([56, 80], 90, 'run', 2) + print([84, 72], 90, 'run', 3)).box([124, 76], 14, 14, 'asks').draw('M118 70L130 82M130 70L118 82', 'asks').draw('M118 50C98 18 54 18 34 44M34 30L33 46L49 43', 'good').done([150, 122], 'From a step with a red cross, a green arrow goes back over the footprints.'),
  watch: () => new Pen().box([75, 54], 60, 40).draw('M56 112H94M75 95V111').draw('M26 38h40M26 54h54M26 70h32', 'way').draw('M104 62a8 8 0 1 0 .1 0M110 77L120 87', 'good').done([150, 122], 'A screen with the lines of a record, and a magnifying glass on it.'),
};

/** One inside the other: a press on a screen starts a run that has a plan. What is behind the voucher is green. */
export function together(): string {
  const { buttons, behindTheVoucher, inside: { boxes, behind } } = SESSION;
  const kind = (id: string) => ([...behindTheVoucher, ...behind].includes(id) ? 'good' : '');
  const pen = new Pen().box([200, 72], 190, 62).draw('M12 38H388');
  pen.put('<circle cx="28" cy="24" r="5" class="light red"/><circle cx="46" cy="24" r="5" class="light gold"/><circle cx="64" cy="24" r="5" class="light green"/>');
  const two = (id: string, name: string, [x, y]: Spot, w = 48) => { pen.box([x, y], w, 28, kind(id)); name.split(' ').forEach((word, i) => pen.words(word, [x, y - 4 + i * 18], 1.12)); };
  two('open-order', buttons['open-order']!, [300, 88]);
  two('send-voucher', buttons['send-voucher']!, [92, 88]);
  pen.put(prints('M384 122C374 104 366 96 352 92', { kind: 'you', from: 12, gap: 15 }) + prints('M208 132C214 108 196 92 146 90', { kind: 'agent', from: 18, gap: 17 }));
  pen.arrow([92, 120], [92, 182]).words('starts', [124, 158], 1.1);
  two('points', boxes['points']!, [92, 218]);
  pen.arrow([142, 218], [168, 218]);
  const corners = closed([[226, 180], [282, 218], [226, 256], [170, 218]], 4);
  pen.draw(line(corners, 24), kind('rule')).words(boxes['rule']!, [226, 224], 1.12);
  pen.arrow([270, 204], [296, 194]).box([346, 186], 46, 24, kind('ten')).words(boxes['ten']!, [346, 192], 1.12);
  pen.arrow([256, 240], [296, 260]).box([346, 268], 46, 24, kind('five')).words(boxes['five']!, [346, 274], 1.12);
  return pen.put(prints('M150 184C166 162 200 152 246 151C286 150 310 148 340 154', { kind: 'run', from: 32, gap: 19 })).done([400, 298], 'The window of an app with two buttons, open order and send voucher. Blue footprints lead to the first and red ones to the second. From send voucher an arrow goes down into a small flowchart: count points, a decision, and then 10 euros or 5 euros. The two buttons, the first step, the decision and 10 euros are green.');
}
