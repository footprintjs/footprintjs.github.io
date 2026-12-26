/* Opens the desk in a real browser and presses its buttons. A person is played by real clicks, and an agent by calls to the door that HACI Footprint gives to
   agents; no AI model runs. What the page shows about the second pattern is what the two records hold after that.
   Run it with `npm install && npm run record` in the folder above. It needs Chrome, and writes trail.json. */
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { chromium } from 'playwright-core';

/** These files of the desk as one script for the browser. A test can ask them as `desk.app`, `desk.trail` and so on. */
async function bundle(...names) {
  const contents = names.map((name) => `import * as ${name} from './${name}.js';`).join('') + `window.desk = { ${names} };`;
  const { outputFiles: [{ text }] } = await build({ stdin: { contents, resolveDir: fileURLToPath(new URL('.', import.meta.url)) }, bundle: true, format: 'esm', platform: 'browser', write: false });
  return text;
}
const browser = await chromium.launch({ channel: 'chrome' });
async function open(script) {
  const page = await browser.newPage();
  const wrong = [];
  page.on('pageerror', ({ message }) => wrong.push(message));
  page.on('console', (said) => { if (['error', 'warning'].includes(said.type())) wrong.push(said.text()); });
  await page.setContent('<!doctype html><title>A small desk</title>');
  await page.addScriptTag({ content: script, type: 'module' });
  await page.waitForFunction(() => window.desk);
  /** Each press may take a moment, and nothing here presses before the last one has settled. */
  const settles = async (answer) => { await page.waitForTimeout(80); if (wrong.length) throw new Error(wrong.join('\n')); return answer; };
  return {
    person: async (name) => { await page.getByRole('button', { name }).click(); return settles(); },
    agent: async (action) => settles(await page.evaluate((one) => window.desk.trail.agentsDoor.call('desk.do_action', { action: one }), action)),
    asks: (what) => page.evaluate(what),
  };
}
const whole = await bundle('app', 'voucher', 'trail', 'ask');

// the story of the page. The agent is early, and at this moment the screen has no such button for it
const story = await open(whole);
const early = await story.agent('send-voucher');
// a voucher of another desk, so that there are two runs to choose from. No other desk runs here: the name of its press is made up
await story.asks(() => window.desk.voucher.worth('B-20', 'another-desk.send-voucher#1').then(() => {}));
for (const name of ['Open order', 'See photos', 'Write note']) await story.person(name);
await story.agent('send-voucher');
const { presses, needs, ...kept } = await story.asks(() => {
  const { ask, trail } = window.desk;
  return { buttons: ask.buttons, presses: ask.presses(), needs: trail.session.transitions().at(-1).evidence.map(({ key, threshold }) => [key, threshold]), ...ask.why() };
});

// the same button, once clicked by the person and once asked for by the agent. The app itself counts how often its function ran
const twice = await open(whole);
await twice.asks(() => { window.ran = 0; window.desk.app.onChange(() => { window.ran += 1; }); });
await twice.person('Write note');
await twice.agent('write-note');
const twoWays = { button: 'write-note', ...await twice.asks(() => ({ by: window.desk.trail.session.transitions().filter(({ cause }) => cause.kind === 'fired').map(({ cause }) => cause.principal), ran: window.ran })) };
// and when the person sends a voucher, that run gets the name of the click too
await twice.person('Open order');
await twice.person('Send voucher');
const byAPerson = await twice.asks(() => ({ press: window.desk.trail.session.transitions().at(-1).id, startedBy: window.desk.voucher.runs.map(({ snapshot }) => snapshot.correlation.operationId) }));
if (byAPerson.startedBy.join() !== byAPerson.press) throw new Error(`The click was ${byAPerson.press}, and the run carries ${byAPerson.startedBy}.`);

// the app with nothing beside it: the same clicks, and the same end
const bare = await open(await bundle('app'));
for (const name of ['Open order', 'See photos', 'Write note', 'Send voucher']) await bare.person(name);
const withoutTrail = await bare.asks(() => ({ ...window.desk.app.desk }));
await browser.close();

const { buttons, ...rest } = kept;
const record = {
  madeBy: 'record/desk/run.mjs',
  buttons,
  early: { button: 'send-voucher', by: 'agent', ok: early.ok, offered: early.actions.map((name) => name.replace('desk.', '')), needs },
  presses: presses.map(({ id, ...press }) => press),
  ...rest,
  twoWays,
  withoutTrail,
};
console.log(JSON.stringify(record, null, 2));
if (process.argv.includes('--write')) writeFileSync(new URL('../trail.json', import.meta.url), JSON.stringify(record, null, 2) + '\n');
