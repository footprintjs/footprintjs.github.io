/** The log: a dark wall of lines, made for developers. It tears, and four of its lines stay: those that the steps wrote. */
import { Track } from '../../kit/track.ts';
import { at, box, H, moving, W, type Follow } from './parts.ts';

/** The lines with words in them: at which step each belongs, and where it is. */
const SAYS = [['order', 226, 59], ['paid', 306, 117], ['price', 226, 175], ['can-go', 298, 233]] as const;
const BARS = [[20, 96], [128, 150], [290, 84], [20, 150], [270, 104], [20, 74], [106, 130], [248, 126], [168, 90], [350, 28], [168, 60], [240, 134], [292, 82], [168, 112], [292, 82], [168, 70], [350, 28], [168, 126], [306, 68]] as const;
const ROWS = [0, 0, 0, 1, 1, 2, 2, 2, 3, 3, 4, 4, 5, 6, 6, 7, 7, 8, 8];
/** The edge of the tear, from the top to the bottom. The left half goes a little under the right one, so that nothing shines through before it tears. */
const edge = (more: number) => [[218, 0], [206, 38], [228, 70], [200, 112], [222, 150], [196, 188], [224, 226], [204, 262], [214, 300]].map(([x, y]) => `L${x! + more} ${y}`).join('');

interface Wall { readonly comes: number; readonly tears: number; readonly flies: number; /** Where its window was before it became the log. */ readonly from: { readonly x: number; readonly y: number; readonly s: number }; readonly steps: Readonly<Record<string, readonly [number, number]>>; readonly wrote: Readonly<Record<string, string>> }

export function log(follow: Follow, { comes, tears, flies, from, steps, wrote }: Wall): string {
  const bars = BARS.map(([x, wide], i) => box(x, 27 + ROWS[i]! * 29, wide, 6, i % 5 === 2 ? '#a0483a' : '#3d5a78', 3)).join('');
  const wall = `<g id="log-wall">${box(0, 0, W, H, '#0a111d', 18)}${bars}</g>`;
  const half = (id: string, d: string, x: number, r: number) => `<clipPath id="${id}"><path d="${d}"/></clipPath>${moving(follow(new Track().to(tears, 0.75, { x, r }, 'in').to(tears + 0.75, 0.05, { o: 0 })), `<g clip-path="url(#${id})">${id === 'log-left' ? wall : '<use href="#log-wall"/>'}</g>`)}`;
  const grows = new Track({ o: 0, ...from }).to(comes, 0.25, { o: 1 }).to(comes + 0.25, 0.6, { x: 0, y: 0, s: 1 }).to(tears + 0.8, 0.05, { o: 0 });
  const lines = SAYS.map(([step, x, y], i) => {
    const text = wrote[step]!;
    const wide = text.length * 7.300 + 20;
    const [tx, ty] = steps[step]!;
    return moving(follow(new Track({ o: 0, x, y: y + 10 }).to(comes + 1 + i * 0.25, 0.3, { o: 1, y }, 'out').to(flies + i * 0.14, 0.6, { x: tx, y: ty, s: 0.55 }).to(flies + 0.55 + i * 0.14, 0.15, { o: 0 })), `${box(-wide / 2, -11, wide, 22, '#ffe7e1', 4, ' stroke="#0a111d" stroke-opacity=".25"')}<text class="told mono" y="4">${text}</text>`);
  }).join('');
  return `${moving(follow(grows), half('log-left', `M0 0${edge(2)}L0 300Z`, -260, -7) + half('log-right', `M400 0${edge(0)}L400 300Z`, 260, 7))}${at(0, 0, lines)}`;
}
