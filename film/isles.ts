/** The libraries at the end of the roads: where each one is when the window is wide and when it is high, and its colour. */
import { WORLDS } from '../pictures/worlds.ts';
import type { Spot } from './strokes.ts';

export interface Isle { readonly id: string; readonly name: string; readonly also?: string; readonly href: string; readonly wide: Spot; readonly narrow: Spot; readonly color: string }
export const ISLES: readonly Isle[] = [
  { id: 'footprintjs', name: 'footprintjs', href: 'https://footprintjs.github.io/footPrint/', wide: [-8.4, -7.2], narrow: [-5.7, -10.4], color: WORLDS.footprintjs.top },
  { id: 'foottrace', name: 'foottrace', href: 'https://footprintjs.github.io/foottrace/', wide: [0.2, -10.4], narrow: [4.9, -11.8], color: WORLDS.foottrace.top },
  { id: 'agentfootprint', name: 'AgentFootprint', href: 'https://agentfootprint.dev/', wide: [8.7, -7], narrow: [6.5, -3.8], color: '#e6b02a' },
  { id: 'hcifootprint', name: 'HACI Footprint', href: 'https://footprintjs.github.io/hcifootprint/', wide: [11.3, 1.4], narrow: [6.2, 4.6], color: WORLDS.hcifootprint.top },
  { id: 'vizfootprint', name: 'VizFootprint', href: 'https://footprintjs.github.io/vizfootprint/', wide: [6, 8.9], narrow: [2.9, 11.6], color: WORLDS.vizfootprint.top },
  { id: 'storyreel', name: 'StoryReel', href: 'https://github.com/footprintjs/storyreel', wide: [-5.6, 9.1], narrow: [-5.6, 8.2], color: WORLDS.stories.top },
  { id: 'blueprint', name: 'Blueprint', also: 'with Smallbusiness', href: 'https://footprintjs.github.io/footprint-blueprint/', wide: [-11.2, 1.6], narrow: [-6.9, -2.3], color: WORLDS.blueprint.top },
];
