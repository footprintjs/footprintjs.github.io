/** Plays the film while somebody scrolls. The page works without it: then a drawn picture with the same story stands in its place. */
import { open, type Film } from './film.ts';
import type { Room } from './eye.ts';
import { clamp, win } from './math.ts';
import { areaOf, inside, type Label } from './press.ts';
import { STOPS, T, partOf, type Told } from './script.ts';

/** How long the pen draws at the beginning, and after how long without a visitor's hand everything comes to rest, in seconds. */
const [DRAWS, RESTS] = [6.2, 40] as const;
/** What stays free between the lowest name and the bar with the dots, in pixels. Beside the words the picture leans with the mouse, and so it needs more. */
const BELOW = { beside: 22, under: 2 } as const;

export function play(root: HTMLElement, opens = open): void {
  const one = <E extends Element>(name: string) => root.querySelector<E>(name)!;
  const [canvas, stage] = [one<HTMLCanvasElement>('canvas'), one<HTMLElement>('.stage')];
  const rail = one<HTMLElement>('.parts');
  const cards = [...root.querySelectorAll<HTMLElement>('[data-say]')];
  const stops = [...root.querySelectorAll<HTMLAnchorElement>('[data-stop]')];
  const names = new Map([...root.querySelectorAll<HTMLAnchorElement>('[data-isle]')].map((name) => [name.dataset['isle']!, name]));
  const told = JSON.parse(one('[data-told]').textContent!) as Told;
  const page = document.documentElement;
  /** Whether anything may move by itself. A visitor can stop it, here and for all pictures of the page. The story still goes with the page. */
  const lives = () => page.classList.contains('moves');
  const small = innerWidth <= innerHeight;
  const film: Film = opens(canvas, told, small);

  const dark = matchMedia('(prefers-color-scheme: dark)');
  const night = () => { film.night(page.dataset['theme'] ? page.dataset['theme'] === 'dark' : dark.matches); wake(); };

  let [t, clock, ink, before, frame, quiet, seen] = [-1, 0, 0, 0, 0, 0, true];
  const lean: [number, number] = [0, 0];
  const mouse: [number, number] = [0, 0];
  let fixed: number | undefined; // for a look at one moment
  /** How far the page is scrolled through the film, in parts of the story. */
  const wants = () => {
    const { top, height } = root.getBoundingClientRect();
    return clamp((parseFloat(getComputedStyle(stage).top) - top) / (height - stage.offsetHeight)) * T.end;
  };
  /** How large a name is. It is measured once for each size of the window. */
  const large = new Map<HTMLElement, Pick<Label, 'wide' | 'tall'>>();
  const labelOf = (name: HTMLElement) => { if (!large.has(name)) large.set(name, { wide: name.offsetWidth, tall: name.offsetHeight }); return large.get(name)!; };
  let [part, mark] = [-1, -1]; // whose words are there, and at which mark we are
  /** Paper behind the words, so that they can be read over everything: as much as these words need. */
  const paper = () => { const card = cards[part]; if (card) stage.style.setProperty('--words', `${card.offsetTop + card.offsetHeight}px`); };
  const show = () => {
    const spots = film.draw(t, clock, Math.max(ink, win(0.02, 0.4, t)), lean);
    const labels = spots.map(({ id, x, y }) => { const label = { x, y, ...labelOf(names.get(id)!) }; return { ...label, x: inside(label, stage.clientWidth) }; });
    for (const [i, { id, y, there }] of spots.entries()) {
      const [name, { up, side }] = [names.get(id)!, areaOf(labels[i]!, labels)];
      name.style.setProperty('--up', `${Math.round(up)}px`);
      name.style.setProperty('--side', `${Math.round(side)}px`);
      name.style.transform = `translate(-50%, 0) translate(${labels[i]!.x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      name.classList.toggle('on', there > 0.5);
    }
    if (!spots.length) for (const name of names.values()) name.classList.remove('on');
    const { no, says } = partOf(t);
    if (no !== mark) stops.forEach((stop, i) => { stop.classList.toggle('past', i <= no); if (i === no) stop.setAttribute('aria-current', 'step'); else stop.removeAttribute('aria-current'); });
    mark = no;
    const now = says ? no : -1;
    if (now === part) return;
    part = now;
    cards.forEach((card, i) => card.classList.toggle('on', i === now));
    root.dataset['part'] = String(now);
    stage.classList.toggle('ends', now === cards.length - 1);
    paper();
  };
  const tick = (now: number) => {
    const passed = Math.min(0.05, (now - before) / 1000 || 0);
    before = now;
    const want = fixed ?? wants();
    if (t < 0 || Math.abs(want - t) > 2.2) t = want; // somebody jumped
    const moves = Math.abs(want - t) > 0.0004;
    t = moves ? t + (want - t) * (1 - Math.exp(-passed * 8.5)) : want;
    quiet = moves ? 0 : quiet + passed;
    if (lives()) {
      clock += passed;
      if (t < 0.6) ink = clamp(ink + passed / DRAWS);
    } else ink = 1; // who stops it while the pen draws sees the whole drawing
    for (const i of [0, 1] as const) lean[i] += (mouse[i] - lean[i]) * (1 - Math.exp(-passed * 4));
    show();
    frame = seen && !document.hidden && (moves || quiet < (lives() ? RESTS : 0)) && fixed === undefined ? requestAnimationFrame(tick) : 0;
  };
  function wake() {
    quiet = 0;
    if (!frame && seen && !document.hidden) { before = performance.now(); frame = requestAnimationFrame(tick); }
  }

  /** Whether the words stand beside the picture, and not above it. The style sheet says so. */
  const beside = () => getComputedStyle(root).getPropertyValue('--beside').trim() === '1';
  /** The part of the stage that the words leave free. */
  const free = (card: HTMLElement): Room => {
    const [width, height] = [stage.clientWidth, stage.clientHeight];
    if (beside()) { const x = card.offsetLeft + card.offsetWidth; return { x: x + 12, y: 14, wide: width - x - 36, tall: rail.offsetTop + 6 }; }
    const y = card.offsetTop + card.offsetHeight;
    return { x: 10, y: y + 4, wide: width - 20, tall: Math.max(180, rail.offsetTop - y - 14) };
  };
  const sizes = new ResizeObserver(() => {
    const [width, height] = [stage.clientWidth, stage.clientHeight];
    if (!width || !height) return;
    large.clear();
    const later = cards.slice(1, -1).map(free);
    const least = later.reduce((a, b) => (b.wide * b.tall < a.wide * a.tall ? b : a));
    // at the end every name stands under its island, and the lowest one needs room too
    const last = free(cards.at(-1)!);
    const lowest = beside() ? labelOf(names.get('foottrace')!).tall + BELOW.beside : labelOf(names.get('trail')!).tall + BELOW.under;
    film.resize(width, height, Math.min(devicePixelRatio, small ? 2 : 1.75), [free(cards[0]!), least, { ...last, tall: last.tall - lowest }]);
    paper();
    if (t >= 0) show();
    wake();
  });
  for (const each of [stage, ...cards]) sizes.observe(each);
  new IntersectionObserver((all) => { seen = all.at(-1)!.isIntersecting; wake(); }).observe(stage);
  for (const [on, name] of [[window, 'scroll'], [document, 'visibilitychange'], [canvas, 'webglcontextrestored']] as const) on.addEventListener(name, wake, { passive: true });
  if (matchMedia('(hover: hover)').matches) root.addEventListener('pointermove', ({ clientX, clientY }) => { if (!lives()) return; mouse[0] = (clientX / innerWidth) * 2 - 1; mouse[1] = (clientY / innerHeight) * 2 - 1; wake(); }, { passive: true });
  const goes = (event: Event, to: number) => {
    event.preventDefault();
    const { top, height } = root.getBoundingClientRect();
    scrollTo({ top: scrollY + top - parseFloat(getComputedStyle(stage).top) + ((height - stage.offsetHeight) * STOPS[to]!) / T.end });
  };
  stops.forEach((stop, i) => stop.addEventListener('click', (event) => goes(event, i)));
  one('[data-stop-next]').addEventListener('click', (event) => goes(event, Math.min(mark + 1, STOPS.length - 1)));
  dark.addEventListener('change', night);
  new MutationObserver(night).observe(page, { attributes: true, attributeFilter: ['data-theme'] });
  new MutationObserver(wake).observe(page, { attributes: true, attributeFilter: ['class'] });
  root.addEventListener('film:to', (event) => { const { detail } = event as CustomEvent<number | undefined>; fixed = detail; if (detail !== undefined) { t = detail; ink = 1; clock = 3 + detail; } frame = 0; show(); wake(); });
  night();
  root.dataset['ready'] = '';
}
