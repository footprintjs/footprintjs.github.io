/** The six pictures of the libraries, in the order of the page. */
import { agentfootprint } from './tiles/agentfootprint.ts';
import { footprintjs } from './tiles/footprintjs.ts';
import { foottrace } from './tiles/foottrace.ts';
import { hcifootprint } from './tiles/hcifootprint.ts';
import { stories } from './tiles/stories.ts';
import type { Tile } from './tiles/tile.ts';
import { vizfootprint } from './tiles/vizfootprint.ts';

export const TILES: Readonly<Record<string, () => Tile>> = { footprintjs, agentfootprint, hcifootprint, vizfootprint, foottrace, stories };
export const allTiles = () => Object.values(TILES).map((draw) => draw());
