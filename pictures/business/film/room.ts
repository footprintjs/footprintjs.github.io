/** The dress shop of the film: a room with a door and its sign, a window, and dresses on a rail. */
import { Track } from '../../kit/track.ts';
import { at, box, dress, DRESSES, flower, H, moving, twig, W, type Follow } from './parts.ts';

export const wall = () => `${box(0, 0, W, H, '#fff3ee', 18)}${box(0, 222, W, 42, '#f7dcdc')}<path d="M0 222H${W}" stroke="#e6bfc2" stroke-width="2"/><path d="M0 264H${W}V282Q${W} 300 ${W - 18} 300H18Q0 300 0 282Z" fill="#d9b390"/><path d="M0 264H${W}M60 264L42 300M150 264L140 300M250 264L260 300M340 264L358 300" stroke="#bd9370" stroke-width="1.500"/>`;

export function room(follow: Follow, turnsAt: number): string {
  const turns = (from: number, to: number) => new Track({ o: from, sy: 1 }).to(turnsAt, 0.14, { sy: 0.05 }, 'in').to(turnsAt + 0.14, 0.01, { o: to }).to(turnsAt + 0.15, 0.3, { sy: 1 }, 'back');
  const sign = (text: string, fill: string, track: Track) => moving(follow(track), `${box(-30, 0, 60, 21, fill, 4)}<text class="told light" y="14.800">${text}</text>`);
  const door = `${box(18, 62, 88, 202, '#fff', 3)}${box(25, 69, 74, 195, '#b9737c')}${box(33, 78, 58, 88, '#d9eef5', 3)}<path d="M33 150q20 -14 58 -4v17q0 3 -3 3H36q-3 0 -3 -3Z" fill="#a9d3a0"/>${box(35, 182, 54, 66, '#a5616b', 3)}<circle cx="90" cy="176" r="3" fill="#ffd98a"/>`
    + at(62, 106, `<path d="M-22 1L0 -16L22 1" fill="none" stroke="#6d5a58" stroke-width="1.500"/>${sign('CLOSED', '#6d6664', turns(1, 0))}${sign('OPEN', '#7d3346', turns(0, 1))}`);
  const rail = `<path d="M252 58H384M262 58V44M374 58V44" stroke="#b08968" stroke-width="4" stroke-linecap="round"/>${DRESSES.map((colours, i) => at(276 + i * 42, 67, dress(colours), 0.82)).join('')}`;
  const garland = [24, 62, 100, 140, 180, 220].map((x, i) => flower(x, 26 + (i % 2) * 7, 0.9, i % 2 ? '#f6d3d6' : undefined)).join('');
  return `${twig(136, 62, 0.8)}${twig(236, 62, 0.8)}<path d="M10 20Q120 46 232 20" fill="none" stroke="#a9c3a0" stroke-width="1.500"/>${garland}${door}${rail}`;
}
