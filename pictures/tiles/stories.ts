/** Pages of a text go in, and a film comes out on the screen. */
import { Scene, type At } from '../kit/iso.ts';
import { CUSTOMER, helper, person } from '../kit/person.ts';
import { Track } from '../kit/track.ts';
import { WORLDS } from '../worlds.ts';
import { SIZE, type Tile } from './tile.ts';

const SHOTS = [
  '<rect width="132" height="78" fill="#ffd27a"/><circle cx="98" cy="24" r="12" fill="#fff6dc"/><path d="M0 78V58Q34 34 66 56T132 46V78Z" fill="#c94a86"/>',
  '<rect width="132" height="78" fill="#dff3ff"/><path d="M22 64V44H40V64ZM52 64V28H70V64ZM82 64V16H100V64Z" fill="#5b2fb0"/><path d="M12 66H120" stroke="#1b2350" stroke-width="3"/>',
  '<rect width="132" height="78" fill="#1d3f8f"/><path d="M34 26H60V44H34ZM74 26H100V44H74Z" fill="#a9c4ff"/><path d="M60 35H74" stroke="#ffc83a" stroke-width="4"/><path d="M34 58H100" stroke="#ffc83a" stroke-width="4" stroke-dasharray="7 6"/>',
];

export function stories(): Tile {
  const s = new Scene(WORLDS.stories, SIZE);
  const [every, first] = [2.4, 1.3];
  const whole = first + SHOTS.length * every;
  s.way([[[-176, 56], [-30, 56]]], 'belt');
  // the pages on their way
  SHOTS.forEach((_, i) => {
    const goes = 0.1 + i * every;
    s.thing([-160, 56], '<path d="M-22 -4L4 -19L26 -6L0 9Z" fill="#fff3f8" stroke="#641a40" stroke-opacity=".4"/><path d="M-11 -4.500L4 -13M-4 -.5L11 -9M3 3.500L14 -3" stroke="#c98aa9" stroke-width="2.600" stroke-linecap="round"/>',
      new Track({ o: 0 }).to(goes, 0.2, { o: 1 }).to(goes, 1.1, { x: 112, y: 65 }, 'even').to(goes + 1, 0.15, { o: 0 }), 'stands', 100);
  });
  const machine = s.block([-10, 56], '', { w: 74, d: 66, h: 40 });
  SHOTS.forEach((_, i) => machine.works.push([first + i * every - 0.2, first + i * every + 0.5]));
  s.thing([-10, 56, 40], (follow) => [-17, 17].map((x) => `<g transform="translate(${x} ${x * 0.58 - 20})"><g ${follow(new Track().to(first - 0.3, whole - first, { r: 720 }, 'even'))}><circle r="15" fill="#fff3f8"/><circle r="4" fill="#641a40"/><path d="M0 -10V-7M8.700 5L6 3.500M-8.700 5L-6 3.500" stroke="#641a40" stroke-width="4" stroke-linecap="round"/></g></g>`).join(''), undefined, 'stands', 60);
  // the screen
  const screen: At = [70, -70];
  s.thing(screen, (follow) => '<path d="M-50 4V-20M50 4V-20" stroke="#350a22" stroke-width="6"/><rect x="-75" y="-107" width="150" height="96" rx="10" fill="#350a22"/>'
    + `<g transform="translate(-66 -98)"><rect width="132" height="78" fill="#4a1230"/>${SHOTS.map((shot, i) => `<g ${follow(new Track({ o: 0 }).to(first + i * every, 0.3, { o: 1 }).to(first + (i + 1) * every, 0.3, { o: i === 2 ? 0 : 1 }))}>${shot}</g>`).join('')}</g>`, undefined, 'stands', 0);
  // two who watch
  s.thing([112, 34], person(CUSTOMER));
  s.thing([150, 6, 22], helper(), new Track().to(0.3, 1.3, { y: -5 }).to(2, 1.3, { y: 0 }).to(3.7, 1.3, { y: -5 }).to(5.4, 1.3, { y: 0 }));
  s.room(screen, { w: 150, d: 24, h: 104 });
  s.room([-150, 56], { w: 40, d: 30, h: 10 });
  s.room([150, 6], { w: 30, d: 30, h: 50 });
  return { picture: s.done(0.4), still: first + every + 1.2 };
}
