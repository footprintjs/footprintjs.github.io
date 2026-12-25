/* The small screen of the front page. Nobody drew its steps: a person and an agent press what they like. It runs for real, and the page shows only what the record holds.
   Run it with `npm install && npm run record` in this folder. It writes trail.json. */
import { writeFileSync } from 'node:fs';
import { defineJourneyMap } from 'hcifootprint';
import { flattenCausalDAG, formatSlice, sliceForKey } from 'foottrace';

// the app names what can be done on the screen, and not in which order
const BUTTONS = {
  'open-order': { does: 'Open order', writes: ['order', 'answer'] },
  'see-photos': { does: 'See photos', writes: ['photos'] },
  'write-note': { does: 'Write note', writes: ['note'] },
  'send-voucher': { does: 'Send voucher', when: { answer: { eq: 'No refund' } }, writes: ['voucher'] },
};
const map = defineJourneyMap('desk', { pages: { desk: { actions: BUTTONS } } });
const session = map.createSession({ node: 'desk', state: { order: '', answer: '', photos: 0, note: '', voucher: '' } });

// what the buttons of the app really do
const ORDERS = { 'A-17': { answer: 'No refund', photos: 2 } };
session.registerActions('desk', {
  handlers: {
    'open-order': () => session.updateState({ order: 'A-17', answer: ORDERS['A-17'].answer }),
    'see-photos': () => session.updateState({ photos: ORDERS['A-17'].photos }),
    'write-note': () => session.updateState({ note: 'Good customer' }),
    'send-voucher': () => session.updateState({ voucher: '10 euros' }),
  },
});
const press = async (id, source) => {
  const answer = session.fire(`desk.${id}`, { source });
  if (answer.ok) await answer.whenSettled;
  return answer;
};

// the agent is early, and the screen says no
const early = await press('send-voucher', 'agent');
for (const [id, source] of [['open-order', 'user'], ['see-photos', 'user'], ['write-note', 'user'], ['send-voucher', 'agent']]) await press(id, source);

const log = session.commitLog().filter(({ trace }) => trace.length); // the first entry only says that the screen is there
const name = (id) => id.split('#')[0].replace('desk.', '');
const by = Object.fromEntries(session.transitions().map(({ id, cause }) => [id, cause.principal]));
const reads = new Map(log.map(({ runtimeStageId, trace }) => [runtimeStageId, [...new Set(trace.flatMap(({ readKeys }) => readKeys))]]));
const why = sliceForKey(session.commitLog(), 'voucher', (id) => reads.get(id) ?? []);
const record = {
  madeBy: 'record/trail.mjs',
  buttons: Object.fromEntries(Object.entries(BUTTONS).map(([id, { does }]) => [id, does])),
  early: { button: 'send-voucher', by: 'agent', ok: early.ok, reason: early.reason, needs: early.evidence.map(({ key, threshold }) => [key, threshold]) },
  presses: log.map(({ runtimeStageId, overwrite }) => ({ button: name(runtimeStageId), by: by[runtimeStageId], wrote: overwrite, allowedBy: reads.get(runtimeStageId) })),
  state: session.state(),
  says: formatSlice(why),
  behindTheVoucher: flattenCausalDAG(why.root).map(({ runtimeStageId }) => name(runtimeStageId)),
};
if (session.why('voucher').split('\n').slice(1).join() !== record.says.split('\n').slice(1).join()) throw new Error('The session gives another answer than the record.');
console.log(JSON.stringify(record, null, 2));
if (process.argv.includes('--write')) writeFileSync(new URL('./trail.json', import.meta.url), JSON.stringify(record, null, 2) + '\n');
