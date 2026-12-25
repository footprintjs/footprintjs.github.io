/* The pages of Blueprint and Smallbusiness. Each has one moving picture, and everything it tells comes from record/business. */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { filmPicture } from '../pictures/business/film/film.ts';
import { planPicture } from '../pictures/business/plan.ts';
import { shopPicture } from '../pictures/business/shop.ts';
import { shops, shopsPicture } from '../pictures/business/shops.ts';
import { colours, Sheet } from '../pictures/kit/frames.ts';
import { appOf, esc, SITE } from './facts.mjs';
import { drawnAs, frames } from './figure.mjs';
import { stage } from './stage.mjs';

const at = (path) => new URL('../' + path, import.meta.url);
const read = (path) => readFileSync(at(path), 'utf8');
const plan = JSON.parse(read('record/business/plan.json'));
const shop = JSON.parse(read('record/business/shop.json'));
const stuck = JSON.parse(read('record/business/stuck.json'));
const times = (n) => `${n} ${n === 1 ? 'time' : 'times'}`;

/** The words for what was recorded, as the cards of a story. A record with something else in it stops the build. */
const told = (rows, words) => rows.map(([key, more]) => {
  if (!words[key]) throw new Error(`No words for ${key}`);
  return { ...words[key], ...more };
});

const asked = told(plan.asked.map(({ unitId, status, errorCode }) => [`${unitId} ${errorCode ?? status}`, { word: errorCode ?? status }]), {
  'school success': { who: 'Teacher', what: 'writes a grade at the school.', ends: 'Done', kind: 'good' },
  'school ACTION_FORBIDDEN': { who: 'Visitor', what: 'tries the same at the school.', ends: 'Refused: not allowed', kind: 'bad' },
  'school ACTION_INPUT_INVALID': { who: 'Teacher', what: 'sends a “mark”, and the plan asks for a “grade”.', ends: 'Refused: wrong form', kind: 'bad' },
  'clinic ACTION_MODULE_DISABLED': { who: 'Teacher', what: 'tries it at the clinic.', ends: 'Refused: a clinic has no grades', kind: 'bad' },
});

const happened = told(shop.told.map(({ who, what, state, refused, toldTheBankToPay, askedTheBank }) => [`${who} ${what}`, {
  word: state ?? refused.code, more: toldTheBankToPay ? 'The bank is told to pay.' : askedTheBank ? 'The bank is only asked.' : '',
}]), {
  'customer asks to send the dress back': { who: 'Customer', what: 'asks to send the dress back.', ends: 'Waits for the owner', kind: 'waits' },
  'customer tries to say yes for the owner': { who: 'Customer', what: 'tries to say yes for the owner.', ends: 'Refused', kind: 'bad' },
  'owner asks to pay back before saying yes': { who: 'Owner', what: 'presses “pay back” before saying yes.', ends: 'Refused: not yet', kind: 'bad' },
  'owner says yes': { who: 'Owner', what: 'says yes.', ends: 'Approved', kind: 'good' },
  'owner has the dress back, and it is fine': { who: 'Owner', what: 'has the dress back, and it is fine.', ends: 'Received', kind: 'good' },
  'owner pays back, and the bank does not answer': { who: 'Owner', what: 'presses “pay back”, and no answer comes.', ends: 'Unknown', kind: 'waits' },
  'owner presses pay back again': { who: 'Owner', what: 'presses “pay back” again.', ends: 'Refunded', kind: 'good' },
});

const [other, yes, again] = stuck.answers;
const says = told([
  ['price', { word: `prices: ${stuck.prices}` }], [stuck.beforeYes.status, { word: stuck.status }], [stuck.asked.finding, { word: stuck.asked.finding }],
  [`${yes.outcome} ${yes.order}`, { word: yes.outcome }], [`${again.outcome} ${again.order}`, { word: again.outcome }],
], {
  price: { who: 'Shop', what: 'asks the carrier for a price.', ends: 'No price', kind: 'bad' },
  stuck: { who: 'Order', what: 'is paid, and cannot go.', ends: 'Stuck', kind: 'bad' },
  'no-price': { who: 'Shop', what: 'walks back and finds the cause.', ends: 'Waits for your yes', kind: 'waits' },
  'applied sent': { who: 'You', what: 'say yes. The second carrier is asked.', ends: 'Sent', kind: 'good' },
  'already-applied sent': { who: 'You', what: 'say yes once more.', ends: 'Done already', kind: 'good' },
});

/** A story with its picture. Each card gets the moment of its answer in the picture. */
const story = ({ draws, cards, ...more }) => {
  const { picture, still, turns, answers } = draws();
  if (cards.length !== answers.length) throw new Error(`${cards.length} cards, and ${answers.length} answers in the picture.`);
  return { picture, html: stage({ sheet: new Sheet(picture, still), picture, still, turns, cards: cards.map((card, i) => ({ ...card, at: answers[i] })), ...more }) };
};
/** A small picture without a story of its own. */
const small = ({ draws, seen }) => {
  const { picture, still } = draws();
  const sheet = new Sheet(picture, still);
  return `<div class="shops" data-picture style="${colours(picture)}"><div class="picture">${drawnAs(picture.at(still), picture, seen)}</div>${frames(sheet)}</div>`;
};
const NAMES = { product: 'What it sells', color: 'What it comes in', customer: 'Who buys', shipping: 'How it gets there' };
const words = `<table class="own"><thead><tr><td></td>${shops.map(({ name }) => `<th scope="col">${esc(name)}</th>`).join('')}</tr></thead><tbody>${Object.entries(NAMES).map(([term, name]) => `<tr><th scope="row">${name}</th>${shops.map(({ says }) => `<td>${esc(says[term])}</td>`).join('')}</tr>`).join('')}</tbody></table>`;

const found = [
  `order-1           ${stuck.status}`,
  `the way back      ${Object.values(stuck.back.nodes).map(({ stageName }) => stageName).join(' ← ')}`,
  `the finding       ${stuck.asked.finding}`,
  `the shop asks     ${stuck.asked.says} ${stuck.asked.asks}`,
  '',
  ...[['a yes for another case', other], ['your yes', yes], ['the same yes again', again]].map(([what, { outcome, order, carrierAsked }]) => `${what.padEnd(23)} ${outcome.padEnd(17)} order: ${order.padEnd(6)} second carrier asked: ${carrierAsked}`),
].join('\n');

const parts = plan.first.map(({ name, gets, saysVisit }, i) => `${name.padEnd(13)} parts: ${gets.join(', ').padEnd(24)} a visit is a “${saysVisit}”\n${''.padEnd(13)} after the change: ${plan.changed[i].gets.join(', ')}`).join('\n');

/** The first lines of code: a file that was run, and what it printed. */
const start = ({ name, run, needs, also }) => `      <section class="start" id="start" aria-labelledby="start-title">
        <div class="wide two">
          <div>
            <h2 id="start-title">Start</h2>
            <p class="under">${needs}</p>
            <pre class="line" tabindex="0"><code>npm install ${name}${also ? ` ${also}` : ''}</code></pre>
            <p class="go"><a class="button main" id="share-agent" href="${`https://github.com/footprintjs/${name}`}#readme">Copy a note for your agent</a></p>
          </div>
          <div>
            <p class="prints">Save it as <code>${run}.mjs</code>, and run <code>node ${run}.mjs</code>:</p>
            <pre class="code" tabindex="0"><code>${esc(read(`record/business/${run}.mjs`).trim())}</code></pre>
            <p class="prints">It prints:</p>
            <pre class="code out" tabindex="0"><code>${esc(read(`record/business/${run}.txt`).trim())}</code></pre>
          </div>
        </div>
      </section>`;

const LIBRARIES = [
  {
    id: 'blueprint', name: 'footprint-blueprint', body: 'page/library/blueprint.html', told: planPicture,
    title: 'Blueprint: one plan, many kinds of customers',
    description: 'A TypeScript library for apps that serve many kinds of customers. One plan says which parts each kind gets, what things are called there, and what can be done there.',
    words: [
      ['Write down the parts once.', 'People, visits, grades, fees. Each part says what it needs.'],
      ['Say who gets what.', 'A school gets grades. A dance studio and a clinic get fees.'],
      ['Each has its own words.', 'The same thing is a session, a check-in or a visit.'],
      ['Change the plan once.', 'A visit now needs reminders, and all three get them.'],
      ['Then somebody acts.', '“Write a grade”, asked for four times. Blueprint checks each one before your code is called.'],
    ],
    head: `            <p class="which">Blueprint</p>
            <h1>One plan. Many kinds of <span class="why">customers.</span></h1>
            <p class="lead">You build one app for schools, dance studios and clinics. Write down once what each kind gets. Blueprint works out the rest.</p>
            <p class="go"><a class="button main" href="#start">Start</a><a class="button" href="https://github.com/footprintjs/footprint-blueprint">Code on GitHub</a></p>`,
    cards: asked, sum: `Grades written: ${times(plan.written.length)}`,
    seen: 'A plan lies on a table with the parts people, visits, grades and fees. Three houses are built from these parts: a school, a dance studio and a clinic. The same thing is called session in the school, check-in in the dance studio and visit in the clinic. Then a new part, reminders, comes on the plan, and each house gets one more floor. At the end a teacher hands in a grade at the school, and it is written. A visitor tries the same and is not allowed. The teacher sends a mark in the wrong form. The teacher tries it at the clinic, which has no grades.',
    more: `<details class="says"><summary>This is a real run. See what came out.</summary><pre tabindex="0">${esc(parts)}</pre><p><a href="https://github.com/footprintjs/footprintjs.github.io/blob/main/record/business/plan.mjs">The code of this run</a>, with Blueprint 4.0.0</p></details>`,
    slots: {},
    start: { run: 'start-plan', needs: 'It needs Node 24, from 24.15 on. Version 4.0.0 is built on footprintjs 15.' },
    note: 'Blueprint (npm: footprint-blueprint) is an open-source TypeScript library for apps that serve many kinds of customers. Modules and profiles are defined once. From them it derives the enabled modules, the words, the roles, the first data and the actions that each customer may use.',
  },
  {
    id: 'smallbusiness', name: 'smallbusiness-footprint', body: 'page/library/smallbusiness.html', told: filmPicture,
    title: 'Smallbusiness: your shop explains itself',
    description: 'A TypeScript library for small shops: orders, returns, refunds and stock. A step can wait for the owner’s yes, and a refund without an answer stays “unknown” until the bank confirms it.',
    words: [
      ['You open your shop.', 'One owner, no tech team. The orders come in on the web.'],
      ['An order gets stuck.', 'The dress is paid, and it does not go out. You do not know why.'],
      ['The question goes round.', 'Support, level 2, a developer. It can take days.'],
      ['A helper chat is kind.', 'It opens a ticket. You still do not know why.'],
      ['The answer lies in a log.', 'It is written for developers, and not for you.'],
      ['This shop walks back.', 'Behind it is a flow of steps. Its footprints lead from “stuck” to the missing price.'],
      ['It asks you, and acts once.', `“${stuck.asked.says} ${stuck.asked.asks}” A second yes changes nothing.`],
    ],
    head: `            <p class="which">Smallbusiness</p>
            <h1>Your shop explains <span class="why">itself.</span></h1>
            <p class="lead">Ready steps for a small shop: orders, returns, refunds. Its sisters, footprintjs and foottrace, bring the way back to the cause.</p>
            <p class="go"><a class="button main" href="#start">Start</a><a class="button" href="https://github.com/footprintjs/smallbusiness-footprint">Code on GitHub</a></p>`,
    cards: says, sum: `The second carrier was asked: ${times(stuck.secondCarrierAsked)}`,
    seen: 'First, how it often goes: a shopkeeper opens a small dress shop, with a shop on the web in soft pink. Somebody buys a dress. It is paid, and then it is stuck. The question “Why?” goes from support to level 2 to a developer, while the calendar goes from day 1 to day 3. A helper chat says sorry and opens a ticket. The answer lies in a dark wall of log lines. Then the log tears, the web shop goes aside, and behind it is a flow of steps: Order, Paid, Delivery price, Can it go. The order runs over them, the first carrier sends no price, and it is stuck. The shopkeeper asks why. The steps behind it light up in green: Can it go, Delivery price with 0 prices, Order. Paid stays dark. The shop asks: ask the second carrier? The shopkeeper says yes, the second carrier sends a price of 6.90 dollars, and the order is sent. A second yes changes nothing: it is done already.',
    more: `<details class="says"><summary>The first five scenes are drawn. From the walk back on it is a real run: see what came out.</summary><pre tabindex="0">${esc(found)}</pre><p>footprintjs runs the order, and foottrace walks back. Smallbusiness asks the owner, waits, and hands the shop one key for each case. The rest is the shop’s own, played in memory here: the two carriers, the rule that names the cause, the words for the owner, and the list of keys that stops a second yes. The first five scenes, with the web shop, the chat and the log, are a drawn example. <a href="https://github.com/footprintjs/footprintjs.github.io/blob/main/record/business/stuck.mjs">The code of this run</a></p></details>`,
    slots: {
      words,
      refund: story({
        draws: shopPicture, cards: happened, sum: `The bank was told to pay: ${times(shop.bank.toldToPay)}`,
        head: `            <h2 id="refund-title">Pressed three times. Paid <span class="why">once.</span></h2>
            <p class="lead">A dress comes back, and the money waits for the owner. Each card is what the library answered.</p>`,
        words: [
          ['The rules come first.', `${shop.order.daysSinceDelivery} days since it was delivered. This shop allows ${shop.policy.returnWindowDays}. Now it waits.`],
          ['Only the owner can say yes.', 'The customer tries, and is refused. And before that yes, no money goes.'],
          ['The bank does not answer.', 'So the refund is “unknown”. The shop does not guess.'],
          ['Press again: it asks first.', 'The bank has paid already. It was told to pay once.'],
        ],
        seen: `A customer asks to send a dress back. The rules say yes, because ${shop.order.daysSinceDelivery} of ${shop.policy.returnWindowDays} days are over, and the shop waits for the owner. The customer tries to say yes and is refused. The owner presses pay back too early and is refused. Then the owner says yes, and the dress comes back. The money goes to the bank, but no answer comes, so the refund is unknown. The owner presses pay back again. The shop asks the bank, and the bank has paid already.`,
        more: '<details class="says"><summary>This is a real run too. How was it made?</summary><p>The steps, the refusals and the word “unknown” come from Smallbusiness 4.0.0. The storage and the bank are small stand-ins in memory, and this bank loses its first answer on purpose. <a href="https://github.com/footprintjs/footprintjs.github.io/blob/main/record/business/shop.mjs">The code of this run</a></p></details>',
      }).html,
      shops: small({ draws: shopsPicture, seen: 'Two small shops side by side. A shop for children’s clothes with its owner in an apron, and a chocolate shop with a palm tree and its owner in an abaya and a hijab. Each says its own word for the same thing: outfit and treat, color and flavor, parent and customer, shipping and delivery.' }),
    },
    start: { run: 'start-shop', also: 'footprint-blueprint', needs: 'Play a payment that gets no answer, on your own computer. It needs Node 24, from 24.15 on. Version 4.0.0 is built on footprintjs 15.' },
    note: 'Smallbusiness (npm: smallbusiness-footprint) is an open-source TypeScript library with commerce workflows for small shops: orders, payments, stock, campaigns, cancellations, returns and refunds. It is built on footprint-blueprint. The app brings its own storage, payment provider and login.',
  },
];
if (plan.first.length !== 3 || shop.bank.toldToPay !== 1 || shop.bank.paidOut !== shop.order.price) throw new Error('The words of the pages no longer say what the runs did.');
if (stuck.answers.map(({ outcome }) => outcome).join() !== 'invalid-decision,applied,already-applied') throw new Error('The owner’s answers no longer end as the page says.');

export function writeLibraries({ data, shared, logo }) {
  const shell = read('page/library/shell.html');
  for (const { id, name, body, told: draws, words, head, cards, sum, seen, more, slots, start: first, note, ...page } of LIBRARIES) {
    const { picture, html: run } = story({ draws, words, head, cards, sum, seen, more });
    const node = data.nodes.find((one) => one.id === id);
    const [url, code, npm] = [`${SITE}${name}/`, `https://github.com/footprintjs/${name}`, `https://www.npmjs.com/package/${name}`];
    const all = {
      ...page, ...slots, id, url, code, npm, shared, logo, run, far: picture.world.far, colours: colours(picture), start: start({ name, ...first }),
      image: `${SITE}assets/og-${id}.png`, imageSays: esc(seen),
      jsonld: `    <script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', ...appOf(node) }).replace(/</g, '\\u003c')}</script>`,
      note: JSON.stringify([note, '', `Page: ${url}`, `Guide and source: ${code}`, `All libraries of the family, for coding agents: ${SITE}llms.txt`].join('\n')).replace(/</g, '\\u003c'),
    };
    const fill = (text) => text.replace(/\{\{(\w+)\}\}/g, (_, slot) => {
      if (!(slot in all)) throw new Error(`${name}: no such place: ${slot}`);
      return all[slot];
    });
    all.body = fill(read(body)).trimEnd();
    mkdirSync(at(name), { recursive: true });
    writeFileSync(at(`${name}/index.html`), fill(shell));
  }
  writeFileSync(at('library.css'), ['library', 'stage', 'smallbusiness'].map((name) => read(`page/library/${name}.css`)).join(''));
}
