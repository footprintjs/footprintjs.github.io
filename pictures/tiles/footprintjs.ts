/** The robot puts the steps on a flow that is already there. Then the flow runs and leaves footprints. */
import { Scene, stay, type Block } from '../kit/iso.ts';
import { helper } from '../kit/person.ts';
import { Track } from '../kit/track.ts';
import { WORLDS } from '../worlds.ts';
import { SIZE, type Tile } from './tile.ts';

export function footprintjs(): Tile {
  const s = new Scene(WORLDS.footprintjs, SIZE);
  s.way([[[-196, 0], [40, 0], [40, -66], [210, -66]], [[40, 0], [40, 66], [210, 66]]]);
  const places = [[-120, 0], [0, 0], [130, -66], [130, 66]] as const;
  const lands = (i: number) => 0.5 + i * 0.75;
  const blocks = places.map((at, i): Block => {
    s.thing(at, '<path class="plan" d="M-65 0L0 -37.5L65 0L0 37.5Z"/>', undefined, 'floor');
    const block = s.block(at, '', { w: 84, d: 54 });
    block.drops(lands(i), 0.45, 40);
    return block;
  });
  // the robot carries each step to its place
  const flies = new Track({ x: -120, y: -96, o: 0 }).to(0, 0.3, { o: 1 });
  places.forEach(([x, y], i) => flies.to(lands(i) - 0.35, 0.4, { x: (x - y) * 0.866, y: (x + y) * 0.5 - 84 }));
  flies.to(lands(4), 0.6, { x: 150, y: -128 }).to(lands(4) + 0.4, 0.3, { o: 0 });
  s.thing([0, 0], helper(), flies);
  const runs = lands(4) + 0.4;
  const [a, b, c, d] = blocks as [Block, Block, Block, Block];
  const one = s.walk([[-198, 0], stay(a, 0.3), stay(b, 0.5), [40, 0], [40, -66], stay(c, 0.4), [212, -66]], runs, { speed: 190, fades: 2 });
  const two = s.walk([[-198, 0], stay(a, 0.3), stay(b, 0.5), [40, 0], [40, 66], stay(d, 0.4), [212, 66]], one[5]!, { speed: 190, fades: 2 });
  return { picture: s.done(0.4), still: two[5]! + 0.2 };
}
