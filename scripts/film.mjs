#!/usr/bin/env node
/* Puts the film of the front page into one file, assets/film/film.js. It needs `npm install`; everything else on the site does not.
   Run it after a change in film/ or in pictures/kit/hand.ts:   npm run film */
import { build } from 'esbuild';
import { mkdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { sourcesOf } from './film-sources.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
mkdirSync(root + 'assets/film', { recursive: true });
await build({
  absWorkingDir: root, entryPoints: ['film/play.ts'], outfile: 'assets/film/film.js',
  bundle: true, minify: true, format: 'esm', target: 'es2022', legalComments: 'inline',
  banner: { js: `/* Made by "npm run film" from film/. Sources: ${sourcesOf(root)}. With three.js, https://threejs.org, MIT License. */` },
});
console.log(`assets/film/film.js ${(statSync(root + 'assets/film/film.js').size / 1024).toFixed(0)} KB`);
