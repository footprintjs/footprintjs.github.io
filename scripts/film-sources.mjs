/* A short sign of everything that the film is made of, so that a test can say when assets/film/film.js is out of date. */
import { createHash } from 'node:crypto';
import { globSync, readFileSync } from 'node:fs';

export const sourcesOf = (root) => {
  const sign = createHash('sha256');
  const files = [...globSync('film/**/*.ts', { cwd: root }).sort(), 'pictures/kit/hand.ts', 'pictures/worlds.ts', 'scripts/film.mjs', 'package-lock.json'];
  for (const file of files) sign.update(file.replaceAll('\\', '/')).update(readFileSync(root + file));
  return sign.digest('hex').slice(0, 16);
};
