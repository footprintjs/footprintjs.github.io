/** What all scenes of the film share: its size, the colours of the dress shop, and small drawings. */
import type { Moves } from '../../kit/iso.ts';

export const [W, H] = [400, 300];
/** Where the people stand, and how far their heads are above it when they are as large as in cast.json. */
export const [FLOOR, TALL] = [278, 135];
/** Where a window of the web stands beside the owner, and how much smaller than the picture it is. */
export const WINDOW = { x: 106, y: 34, s: 0.72 } as const;
export type Follow = Moves;

export const INK = '#3a3330';
export const ROSE = '#a9565f';
export const PINK = '#eab8bf';
export const DRESSES = [['#c56f7c', '#f2bcc6'], ['#8d7ab8', '#d6c9ec'], ['#5f9a8c', '#c4e2d8']] as const;

export const box = (x: number, y: number, w: number, h: number, fill: string, round = 0, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}"${round ? ` rx="${round}"` : ''} fill="${fill}"${more}/>`;
export const words = (x: number, y: number, text: string, kind = '') => `<text class="told${kind ? ` ${kind}` : ''}" x="${x}" y="${y}">${text}</text>`;
export const at = (x: number, y: number, inner: string, s = 1) => `<g transform="translate(${x} ${y})${s === 1 ? '' : ` scale(${s})`}">${inner}</g>`;
export const moving = (attributes: string, inner: string) => `<g ${attributes}>${inner}</g>`;

/** A dress on its hanger, 56 wide and 74 high. Its [0, 0] is the hook. */
export const dress = ([top, skirt]: readonly [string, string]) => '<path d="M0 0q5 -7 0 -8M-15 9L0 1L15 9" fill="none" stroke="#b08968" stroke-width="1.800" stroke-linecap="round"/>'
  + `<path d="M-10 32Q-32 48 -28 70Q-21 75 -14 70Q-7 76 0 71Q7 76 14 70Q21 75 28 70Q32 48 10 32Z" fill="${skirt}"/><path d="M-6 36Q-14 54 -14 68M6 36Q14 54 14 68M0 36V68" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="1.400"/>`
  + `<path d="M-13 9Q-8 16 0 16Q8 16 13 9L12 33H-12Z" fill="${top}"/><path d="M-12 30H12V35H-12Z" fill="#fff" fill-opacity=".75"/><path d="M0 32L-8 27V38ZM0 32L8 27V38Z" fill="${top}"/>`;

/** A small flower with five leaves. */
export const flower = (x: number, y: number, s: number, fill = PINK) => at(x, y, `${[0, 72, 144, 216, 288].map((r) => `<ellipse cy="-5.500" rx="3.600" ry="5.200" transform="rotate(${r})" fill="${fill}"/>`).join('')}<circle r="2.400" fill="${ROSE}"/>`, s);
export const twig = (x: number, y: number, s: number) => at(x, y, '<path d="M0 0Q6 -20 0 -44M3 -14Q12 -18 13 -25Q4 -24 3 -14M3 -26Q-7 -29 -8 -37Q1 -36 3 -26" fill="none" stroke="#a9c3a0" stroke-width="1.800" stroke-linecap="round"/>', s);

/** A window of the web, as large as the picture, with what is in it below its bar. */
export const browser = (url: string, paper: string, inner: string) => `${box(0, 0, W, H, paper, 12)}<path d="M0 26V12Q0 0 12 0H388Q400 0 400 12V26Z" fill="#fff"/><path d="M0 26H400" stroke="${INK}" stroke-opacity=".12"/>`
  + `<circle cx="15" cy="13" r="4" fill="#ff7a6b"/><circle cx="28" cy="13" r="4" fill="#ffc83a"/><circle cx="41" cy="13" r="4" fill="#4fc38a"/>${box(110, 5, 180, 16, '#f3efec', 8)}<text class="told soft" x="200" y="17">${url}</text>${inner}<rect x=".75" y=".75" width="${W - 1.5}" height="${H - 1.5}" rx="11.500" fill="none" stroke="${INK}" stroke-opacity=".16" stroke-width="1.500"/>`;
/** The place of a window beside the owner. */
export const beside = (inner: string) => at(WINDOW.x, WINDOW.y, inner, WINDOW.s);
