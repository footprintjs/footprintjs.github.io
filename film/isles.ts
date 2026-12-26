/**
 * The end of the story: two ways to work, and the libraries of each. On the one side somebody drew a plan first, and on the other nobody did.
 * Here is where everything is when the window is wide and when it is high, and what colour it has.
 */
import { WORLDS } from '../pictures/worlds.ts';
import type { Spot } from './strokes.ts';

export type Way = 'flow' | 'trail';
/** `lines`: its name. Where there is little room, a long one goes on in a second line. */
export interface Middle { readonly id: Way; readonly lines: readonly string[]; readonly also: string; readonly href: string; readonly wide: Spot; readonly narrow: Spot }
export const MIDDLES: Readonly<Record<Way, Middle>> = {
  flow: { id: 'flow', lines: ['The flowchart pattern'], also: 'You draw the plan first.', href: '#pattern', wide: [0, 0], narrow: [0, 0] },
  trail: { id: 'trail', lines: ['The interaction', 'trail pattern'], also: 'Nobody drew a plan.', href: '#trail', wide: [14.2, 0.3], narrow: [0.2, 15.2] },
};
/** `of`: the way that a library stands for. `reads`: whose prints it reads. foottrace reads those of HACI Footprint too; VizFootprint still has a record of its own kind, so there is no road between them. */
export interface Isle { readonly id: string; readonly name: string; readonly also?: string; readonly of: Way; readonly reads?: string; readonly href: string; readonly wide: Spot; readonly narrow: Spot; readonly color: string }
export const ISLES: readonly Isle[] = [
  { id: 'footprintjs', name: 'footprintjs', of: 'flow', href: 'https://footprintjs.github.io/footPrint/', wide: [-3.6, -10.2], narrow: [-5.7, -9.4], color: WORLDS.footprintjs.top },
  { id: 'agentfootprint', name: 'AgentFootprint', of: 'flow', href: 'https://agentfootprint.dev/', wide: [-9.9, -4.4], narrow: [5.3, -9.4], color: '#e6b02a' },
  { id: 'blueprint', name: 'Blueprint', also: 'with Smallbusiness', of: 'flow', href: 'https://footprintjs.github.io/footprint-blueprint/', wide: [-9.2, 5.6], narrow: [-7.6, 6.6], color: WORLDS.blueprint.top },
  { id: 'storyreel', name: 'StoryReel', of: 'flow', href: 'https://github.com/footprintjs/storyreel', wide: [-0.4, 10.2], narrow: [-0.2, 7.8], color: WORLDS.stories.top },
  { id: 'hcifootprint', name: 'HACI Footprint', of: 'trail', href: 'https://footprintjs.github.io/hcifootprint/', wide: [17.4, -9.6], narrow: [7, 21.2], color: WORLDS.hcifootprint.top },
  { id: 'vizfootprint', name: 'VizFootprint', of: 'trail', href: 'https://footprintjs.github.io/vizfootprint/', wide: [15.6, 10.4], narrow: [-6.8, 21], color: WORLDS.vizfootprint.top },
  { id: 'foottrace', name: 'foottrace', of: 'flow', reads: 'hcifootprint', href: 'https://footprintjs.github.io/foottrace/', wide: [6.7, -10.6], narrow: [7.6, 6.6], color: WORLDS.foottrace.top },
];
