/**
 * A canvas context that writes SVG paths, as far as the people of the film need it. Each point is kept after the transform,
 * so a path stands on its own. What it cannot write (words, clips, gradients) stops the export.
 */
const n = (value) => String(Math.round(value * 10) / 10).replace(/^(-?)0\./, '$1.');
const TURN = Math.PI * 2;

function colour(css) {
  const rgba = /^rgba?\(([^)]+)\)$/.exec(css);
  if (!rgba) return [css.toLowerCase(), 1];
  const [r, g, b, a = 1] = rgba[1].split(',').map(Number);
  return ['#' + [r, g, b].map((part) => Math.round(part).toString(16).padStart(2, '0')).join(''), a];
}

export class SvgContext {
  #out = [];
  #kept = [];
  #matrix = [1, 0, 0, 1, 0, 0];
  #path = '';
  #dash = [];
  fillStyle = '#000'; strokeStyle = '#000'; lineWidth = 1; lineCap = 'butt'; lineJoin = 'miter'; globalAlpha = 1;

  get svg() { return this.#out.join(''); }

  save() {
    const { fillStyle, strokeStyle, lineWidth, lineCap, lineJoin, globalAlpha } = this;
    this.#kept.push([[...this.#matrix], this.#dash, { fillStyle, strokeStyle, lineWidth, lineCap, lineJoin, globalAlpha }]);
  }
  restore() {
    const [matrix, dash, look] = this.#kept.pop();
    [this.#matrix, this.#dash] = [matrix, dash];
    Object.assign(this, look);
  }
  transform(a, b, c, d, e, f) {
    const [A, B, C, D, E, F] = this.#matrix;
    this.#matrix = [A * a + C * b, B * a + D * b, A * c + C * d, B * c + D * d, A * e + C * f + E, B * e + D * f + F];
  }
  translate(x, y) { this.transform(1, 0, 0, 1, x, y); }
  scale(x, y) { this.transform(x, 0, 0, y, 0, 0); }
  rotate(r) { this.transform(Math.cos(r), Math.sin(r), -Math.sin(r), Math.cos(r), 0, 0); }
  getTransform() { const [a, b, c, d, e, f] = this.#matrix; return { a, b, c, d, e, f }; }
  setLineDash(dash) { this.#dash = dash; }

  #at(x, y) { const [a, b, c, d, e, f] = this.#matrix; return `${n(a * x + c * y + e)} ${n(b * x + d * y + f)}`; }
  /** How much larger than drawn a line is. */
  get #large() { const [a, b, c, d] = this.#matrix; return Math.sqrt(Math.abs(a * d - b * c)); }

  beginPath() { this.#path = ''; }
  closePath() { this.#path += 'Z'; }
  moveTo(x, y) { this.#path += `M${this.#at(x, y)}`; }
  lineTo(x, y) { this.#path += `${this.#path ? 'L' : 'M'}${this.#at(x, y)}`; }
  quadraticCurveTo(a, b, x, y) { this.#path += `Q${this.#at(a, b)} ${this.#at(x, y)}`; }
  bezierCurveTo(a, b, c, d, x, y) { this.#path += `C${this.#at(a, b)} ${this.#at(c, d)} ${this.#at(x, y)}`; }
  rect(x, y, w, h) { this.moveTo(x, y); this.lineTo(x + w, y); this.lineTo(x + w, y + h); this.lineTo(x, y + h); this.closePath(); }
  roundRect(x, y, w, h, round = 0) {
    const corners = Array.isArray(round) ? round : [round];
    const [a, b, c, d] = [corners[0], corners[1] ?? corners[0], corners[2] ?? corners[0], corners[3] ?? corners[1] ?? corners[0]].map((r) => Math.min(r, w / 2, h / 2));
    this.moveTo(x + a, y);
    this.lineTo(x + w - b, y); this.quadraticCurveTo(x + w, y, x + w, y + b);
    this.lineTo(x + w, y + h - c); this.quadraticCurveTo(x + w, y + h, x + w - c, y + h);
    this.lineTo(x + d, y + h); this.quadraticCurveTo(x, y + h, x, y + h - d);
    this.lineTo(x, y + a); this.quadraticCurveTo(x, y, x + a, y);
    this.closePath();
  }
  arc(x, y, r, from, to, back) { this.ellipse(x, y, r, r, 0, from, to, back); }
  /** Curves of a quarter turn at most, which is as near to an ellipse as an eye can see. */
  ellipse(x, y, rx, ry, turned, from, to, back = false) {
    let by = to - from;
    if (Math.abs(by) >= TURN) by = back ? -TURN : TURN;
    else if (!back && by < 0) by += TURN;
    else if (back && by > 0) by -= TURN;
    const parts = Math.max(1, Math.ceil(Math.abs(by) / (TURN / 4) - 1e-6));
    const step = by / parts;
    const pull = (4 / 3) * Math.tan(step / 4);
    const on = (u, v) => [x + Math.cos(turned) * rx * u - Math.sin(turned) * ry * v, y + Math.sin(turned) * rx * u + Math.cos(turned) * ry * v];
    const start = on(Math.cos(from), Math.sin(from));
    if (this.#path && !this.#path.endsWith('Z')) this.lineTo(...start);
    else this.moveTo(...start);
    for (let i = 0; i < parts; i += 1) {
      const [p, q] = [from + i * step, from + (i + 1) * step];
      const [cp, sp, cq, sq] = [Math.cos(p), Math.sin(p), Math.cos(q), Math.sin(q)];
      this.bezierCurveTo(...on(cp - pull * sp, sp + pull * cp), ...on(cq + pull * sq, sq - pull * cq), ...on(cq, sq));
    }
    if (Math.abs(by) === TURN) this.closePath();
  }

  #paint(kind, style) {
    if (typeof style !== 'string') throw new Error(`A ${kind} is no plain colour.`);
    const [css, alpha] = colour(style);
    const seen = alpha * this.globalAlpha;
    return seen < 0.01 ? null : `${kind}="${css}"${seen > 0.995 ? '' : ` ${kind}-opacity="${n(seen * 100) / 100}"`}`;
  }
  fill() {
    const paint = this.#path && this.#paint('fill', this.fillStyle);
    if (paint) this.#out.push(`<path d="${this.#path}" ${paint}/>`);
  }
  stroke() {
    const paint = this.#path && this.#paint('stroke', this.strokeStyle);
    if (!paint) return;
    const large = this.#large;
    const dash = this.#dash.length ? ` stroke-dasharray="${this.#dash.map((long) => n(long * large)).join(' ')}"` : '';
    this.#out.push(`<path d="${this.#path}" fill="none" ${paint} stroke-width="${n(this.lineWidth * large)}"${this.lineCap === 'round' ? ' stroke-linecap="round"' : ''}${this.lineJoin === 'round' ? ' stroke-linejoin="round"' : ''}${dash}/>`);
  }
  fillText(words) { throw new Error(`Words in a figure: ${words}`); }
  clip() { throw new Error('A clip in a figure.'); }
  createLinearGradient() { throw new Error('A gradient in a figure.'); }
}
