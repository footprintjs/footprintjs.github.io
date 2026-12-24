/** One tile of the page: its picture, and the moment of it that stands there before anything moves. The pictures have no words, because they show what a library is for, and not a run of it. */
import type { Picture } from '../kit/iso.ts';

export interface Tile { readonly picture: Picture; readonly still: number }
export const SIZE = [400, 250] as const;
