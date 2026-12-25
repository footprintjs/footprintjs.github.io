/** The dress shop on the web, and what becomes of one order in it. The shop is made up. */
import { Track } from '../../kit/track.ts';
import { at, box, browser, dress, DRESSES, flower, INK, moving, ROSE, twig, type Follow } from './parts.ts';

const PLACES = [68, 200, 332];

/** The page of the shop: what every visitor sees. */
export function shopPage(): string {
  const goods = PLACES.map((x, i) => at(x, 0, `${box(-58, 112, 116, 174, '#fff', 10)}${box(-51, 119, 102, 108, '#fbe6e4', 7)}${at(0, 134, dress(DRESSES[i]!), 1.15)}<text class="told" x="-48" y="246" style="text-anchor:start">$${[48, 52, 45][i]}</text>${box(-48, 254, 96, 24, ROSE, 12)}<text class="told light" y="270.500">Buy</text>`)).join('');
  return browser('your-shop.example', '#fff3ee', `${twig(24, 104, 1.1)}${twig(376, 104, 1.1)}${flower(38, 52, 1.1)}${flower(362, 52, 1.1)}${flower(54, 88, 0.8, '#f6d3d6')}${flower(346, 88, 0.8, '#f6d3d6')}`
    + `<text class="told serif" x="200" y="70">Dresses for little dancers</text><text class="told soft" x="200" y="92">Made by hand, one at a time</text>${goods}`);
}

/** Somebody buys a dress. The order is paid, and then it does not go out. */
export function order(follow: Follow, { comes, taps, paid, stuck }: Readonly<Record<'comes' | 'taps' | 'paid' | 'stuck', number>>): string {
  const press = `<g transform="translate(200 266)"><g ${follow(new Track({ o: 0, s: 0.6 }).to(taps, 0.12, { o: 0.55 }).to(taps + 0.12, 0.35, { s: 1.5, o: 0 }, 'out'))}><circle r="26" fill="#fff"/></g></g>`;
  const hand = moving(follow(new Track({ o: 0, x: 330, y: 200 }).to(comes, 0.15, { o: 1 }).to(comes, taps - comes - 0.1, { x: 206, y: 268 }).to(taps - 0.05, 0.1, { s: 0.85 }).to(taps + 0.06, 0.15, { s: 1 }).to(taps + 0.4, 0.2, { o: 0 })), `<path d="M0 0L0 22L5.500 17L10 26L14 24L9.500 15.500H17Z" fill="#fff" stroke="${INK}" stroke-width="1.600" stroke-linejoin="round"/>`);
  const pops = (when: number, inner: string) => moving(follow(new Track({ o: 0, s: 0.4 }).to(when, 0.3, { o: 1, s: 1 }, 'back')), inner);
  const pill = (text: string, fill: string) => `${box(-34, -14, 68, 28, fill, 14)}<text class="told light big" y="5">${text}</text>`;
  const row = (y: number, name: string, end: string) => `<text class="told big" x="-78" y="${y + 5}" style="text-anchor:start">${name}</text>${at(92, y, end)}`;
  const shakes = new Track();
  for (const [i, x] of [6, -6, 4, -3, 0].entries()) shakes.to(stuck + i * 0.07, 0.07, { x });
  const slip = `<g ${follow(shakes)}>${box(-150, -74, 300, 148, '#fff', 14, ` stroke="${ROSE}" stroke-opacity=".35" stroke-width="2"`)}${at(-112, -34, dress(DRESSES[1]), 1.05)}<text class="told serif small" x="-78" y="-42" style="text-anchor:start">One dress, $52</text>${row(-10, 'Paid', pops(paid, pill('yes', '#1f8a5b')))}${row(34, 'On its way', pops(stuck, pill('stuck', '#c93a2c')))}</g>`;
  return `${press}${hand}<g transform="translate(200 172)"><g ${follow(new Track({ o: 0, y: 40 }).to(taps + 0.45, 0.4, { o: 1, y: 0 }, 'out'))}>${slip}</g></g>`;
}
