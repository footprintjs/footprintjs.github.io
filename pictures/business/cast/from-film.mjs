/**
 * The people of the film "Your app explains itself", as drawings for a page. The film draws them in code, so nothing is
 * traced by hand here: each pose is the film's own figure at one moment, written as SVG paths into cast.json.
 *
 *   node pictures/business/cast/from-film.mjs <folder of the film>
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { SvgContext } from './svg-context.mjs';

if (!process.argv[2]) throw new Error('Which folder has the film?');
const film = resolve(process.argv[2]);
const { compilePerson } = await import(pathToFileURL(join(film, 'kits/people/index.mjs')).href);
const { cast } = JSON.parse(readFileSync(join(film, 'versions/general.json'), 'utf8'));
const context = { clock: { start: () => 0, at: () => 0, total: 60 }, scene: 'page', cast };

/** Who, in which mood, doing what, and at which second of it. */
const POSES = {
  'owner glad': ['owner', 'happy', '', 2],
  'owner waves': ['owner', 'delighted', 'wave', 1.5],
  'owner waves back': ['owner', 'delighted', 'wave', 1.72],
  'owner shrugs': ['owner', 'worried', 'shrug', 1.2],
  'owner calls': ['owner', 'worried', 'phone', 2],
  'owner wonders': ['owner', 'puzzled', 'think', 2],
  'support listens': ['support', 'neutral', '', 2],
  'support shrugs': ['support', 'puzzled', 'shrug', 1.2],
  'agent listens': ['agent', 'neutral', '', 2],
  'agent shrugs': ['agent', 'puzzled', 'shrug', 1.2],
  'developer listens': ['developer', 'neutral', '', 2],
  'developer wonders': ['developer', 'puzzled', 'think', 2],
};
const drawn = Object.entries(POSES).map(([name, [look, mood, does, at]]) => {
  const c = new SvgContext();
  compilePerson({ id: name, look, at: [0, 0], size: 118, facing: 1, seed: 3, moods: [{ at: 0, mood }], does: does ? [{ at: 0.3, do: does }] : [] }, context).draw(c, at);
  return [name, c.svg];
});
writeFileSync(new URL('cast.json', import.meta.url), JSON.stringify({ madeBy: 'pictures/business/cast/from-film.mjs', from: 'Your app explains itself, the English film', people: Object.fromEntries(drawn) }, null, 1) + '\n');
console.log(drawn.map(([name, svg]) => `${name}: ${svg.length}`).join('\n'));
