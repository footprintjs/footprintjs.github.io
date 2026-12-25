/* The two shops that come with Smallbusiness, and the word that each of them has for the same thing. The page shows only
   what this prints. Run it with `npm install && npm run record` in this folder. It writes words.json. */
import { writeFileSync } from 'node:fs';
import { chocolateShopProfile, kidsBoutiqueProfile, resolveBusinessTerminology } from 'smallbusiness-footprint';

const SHOWN = ['product', 'color', 'customer', 'shipping'];
const record = {
  madeBy: 'record/business/words.mjs', library: 'smallbusiness-footprint 4.0.0',
  shops: [kidsBoutiqueProfile, chocolateShopProfile].map(({ type, displayName }) => {
    const terms = resolveBusinessTerminology(type);
    return { type, name: displayName, says: Object.fromEntries(SHOWN.map((term) => [term, terms[term].singular])) };
  }),
};
console.log(JSON.stringify(record, null, 2));
if (process.argv.includes('--write')) writeFileSync(new URL('./words.json', import.meta.url), JSON.stringify(record, null, 2) + '\n');
