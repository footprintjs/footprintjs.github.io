/* The headings of the front page, written with the marker. A reader's program still reads the words themselves. */
import { wide, written } from '../pictures/kit/hand.ts';

/** One unit of the letters in em, so that a capital is as high as in the font of the page. */
const UNIT = 0.074;
const [ABOVE, BELOW] = [11.5, 4.5];
const em = (value) => `${(value * UNIT).toFixed(3)}em`;

const word = (text, i) => {
  const across = wide(text) + 1.6;
  const d = written(text, [across / 2, 0]).map((stroke) => stroke.d).join('');
  return `<svg viewBox="0 ${-ABOVE} ${across.toFixed(1)} ${ABOVE + BELOW}" style="width:${em(across)};height:${em(ABOVE + BELOW)};--i:${i}"><path pathLength="1" d="${d}"/></svg>`;
};
/** The words as strokes. What stands between two stars gets a mark of its own, and an underscore keeps two words on one line. */
export const byHand = (text) => {
  let i = 0;
  const drawn = text.split('*').map((part, k) => {
    const words = part.trim().split(/\s+/).filter(Boolean).map((one) => { const together = one.split('_').map((each) => word(each, i++)); return together.length > 1 ? `<span class="together">${together.join(' ')}</span>` : together[0]; }).join(' ');
    return k % 2 ? `<span class="marked">${words}</span>` : words;
  }).filter(Boolean).join(' ');
  return `<span class="read">${text.replaceAll('*', '').replaceAll('_', ' ')}</span><span class="hand" aria-hidden="true">${drawn}</span>`;
};
/** Everything on a page that asks for it with `data-hand`. */
export const writeByHand = (html) => html.replace(/<(\w+)([^>]*) data-hand>([^<]+)<\/\1>/g, (_, tag, more, text) => `<${tag}${more} data-draws>${byHand(text)}</${tag}>`);
