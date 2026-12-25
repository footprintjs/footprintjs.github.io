/** Tracks in the snow, past the posts of a way. Then they glow, from the last one back to the first. */
import { Scene, type At } from '../kit/iso.ts';
import { Track } from '../kit/track.ts';
import { WORLDS } from '../worlds.ts';
import { SIZE, type Tile } from './tile.ts';

export function foottrace(): Tile {
  const s = new Scene(WORLDS.foottrace, SIZE);
  const way: At[] = [[-210, -20], [-70, -20], [-70, 60], [60, 60], [60, -30], [200, -30]];
  const long = way.slice(1).reduce((sum, [x, y], i) => sum + Math.hypot(x - way[i]![0], y - way[i]![1]), 0);
  const speed = 170;
  const there = 0.2 + long / speed;
  const back = there + 0.9;
  const ends = back + long / 260 + 1.8;
  s.walk(way, 0.2, { speed, until: ends, kind: 'print', stride: 19 });
  s.walk([...way].reverse().slice(0, 4), back, { speed: 260, until: ends, kind: 'glow', stride: 19 });
  const posts = [[-120, -48], [-98, 72], [20, 88], [88, -4], [150, -62]] as const;
  posts.forEach(([x, y], i) => s.thing([x, y], (follow) => `<path d="M0 0L30 15" stroke="#0d1a44" stroke-opacity=".34" stroke-width="5" stroke-linecap="round"/><path d="M0 0V-42" stroke="#5a3a26" stroke-width="5" stroke-linecap="round"/><rect x="-19" y="-55" width="38" height="17" rx="4" fill="#16245a"/><rect x="-12" y="-49" width="${i % 2 ? 24 : 17}" height="5" rx="2.5" fill="#c8d6ff"/>`
    + (i ? `<g ${follow(Track.spans([[back + (4 - i) * 0.32, ends]], { on: 0.3, off: 0.4 }))}><rect x="-19" y="-55" width="38" height="17" rx="4" fill="#ffb648"/><rect x="-12" y="-49" width="${i % 2 ? 24 : 17}" height="5" rx="2.5" fill="#6b3a00"/></g>` : ''), undefined, 'stands'));
  posts.forEach(([x, y]) => s.room([x, y], { w: 30, d: 30, h: 58 }));
  return { picture: s.done(0.5), still: ends - 0.4 };
}
