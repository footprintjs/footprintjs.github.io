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
  trail: { id: 'trail', lines: ['The interaction', 'trail pattern'], also: 'Nobody drew a plan.', href: '#trail', wide: [14.2, 0.3], narrow: [0.2, 21.8] },
};
/**
 * `of`: the way that a library stands for. foottrace stands for none of them, because it is there for both.
 * `reads`: whose record it opens. VizFootprint still has a record of its own kind, so no road goes from there to foottrace.
 * `large`: how much larger than the others it is.
 */
export interface Isle { readonly id: string; readonly name: string; readonly also?: readonly string[]; readonly of?: Way; readonly reads?: readonly string[]; readonly large?: number; readonly href: string; readonly wide: Spot; readonly narrow: Spot; readonly color: string }
export const ISLES: readonly Isle[] = [
  { id: 'footprintjs', name: 'footprintjs', of: 'flow', href: 'https://footprintjs.github.io/footPrint/', wide: [-1.9, 10], narrow: [-8.3, 7], color: WORLDS.footprintjs.top },
  { id: 'agentfootprint', name: 'AgentFootprint', of: 'flow', href: 'https://agentfootprint.dev/', wide: [-9.9, -4.4], narrow: [-6, -9], color: '#e6b02a' },
  { id: 'blueprint', name: 'Blueprint', also: ['with Smallbusiness'], of: 'flow', href: 'https://footprintjs.github.io/footprint-blueprint/', wide: [-9.9, 5], narrow: [9.8, -3.3], color: WORLDS.blueprint.top },
  { id: 'storyreel', name: 'StoryReel', of: 'flow', href: 'https://github.com/footprintjs/storyreel', wide: [-1.4, -10.4], narrow: [4.9, -9.7], color: WORLDS.stories.top },
  { id: 'hcifootprint', name: 'HACI Footprint', of: 'trail', href: 'https://footprintjs.github.io/hcifootprint/', wide: [15.9, 10], narrow: [9, 9.8], color: WORLDS.hcifootprint.top },
  { id: 'vizfootprint', name: 'VizFootprint', of: 'trail', href: 'https://footprintjs.github.io/vizfootprint/', wide: [16.2, -9.8], narrow: [-8.6, 18.8], color: WORLDS.vizfootprint.top },
  { id: 'foottrace', name: 'foottrace', also: ['Go back in time.', 'Walk back to why.'], reads: ['footprintjs', 'hcifootprint'], large: 1.6, href: 'https://footprintjs.github.io/foottrace/', wide: [7, 10.8], narrow: [0, 10.8], color: WORLDS.foottrace.top },
];
