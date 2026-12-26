/**
 * A reader who turns the phone stays at the line they were reading. The page gets another length then, and a browser
 * may only keep the distance to its top. A story that is as long as 15 windows makes the difference very large: the
 * reader would land in another part of the page.
 */

/** The place is taken when nobody has scrolled for so long, in ms. */
const RESTS = 150;

/**
 * `bar` stays at the top of the window, and people read below it. `story` is as long as many windows, so the height of
 * the window changes it too. `lines` is all that can be read after it, in the order of the page.
 */
export function keepPlace(bar: Element, story: HTMLElement | null, lines: readonly Element[]): void {
  const page = document.documentElement;
  const all = story ? [story, ...lines] : lines;
  /** Another one when the page is laid out again. A phone that hides its address bar changes only `innerHeight`. */
  const layout = () => `${page.clientWidth} ${story?.offsetHeight}`;
  /** Where the page can be read from, in pixels from the top of the window. */
  const edge = () => Math.max(0, bar.getBoundingClientRect().bottom);
  /** The first line that can be seen: which part of it is above the edge, or how many pixels it is below. */
  let place: { readonly line: Element; readonly above: number; readonly below: number; laid: string } | undefined;
  const take = () => {
    const [at, laid] = [edge(), layout()];
    place = undefined;
    for (const line of all) {
      const { top, bottom, height } = line.getBoundingClientRect();
      // of two lines inside each other it is the inner one. What is hidden has its end at 0
      if (bottom <= at || (place && !place.line.contains(line))) continue;
      place = { line, above: Math.max(0, at - top) / height, below: Math.max(0, top - at), laid };
    }
  };
  let rests: ReturnType<typeof setTimeout> | undefined;
  addEventListener('scroll', () => { clearTimeout(rests); rests = setTimeout(take, RESTS); }, { passive: true });
  addEventListener('resize', () => {
    const laid = layout();
    if (!place || place.laid === laid) return;
    place.laid = laid;
    const { top, height } = place.line.getBoundingClientRect();
    scrollBy({ top: top + height * place.above - place.below - edge(), behavior: 'instant' });
  });
}
