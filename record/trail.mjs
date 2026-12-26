/* The small screen of the front page. Nobody drew the order of its steps: a person and an agent press what they like. One of its buttons starts a small flowchart, and that has a plan.
   It runs for real, and the page shows only what the two records hold. Run it with `npm install && npm run record` in this folder. It writes trail.json. */
import { writeFileSync } from 'node:fs';
import { decide, flowChart, FlowChartExecutor } from 'footprintjs';
import { controlDepRecorder } from 'footprintjs/trace';
import { defineJourneyMap } from 'hcifootprint';
import { flattenCausalDAG, formatSlice, keysReadFromExecutionTree, sliceForKey } from 'foottrace';

// without a plan: the app names what can be done on the screen, and not in which order
const BUTTONS = {
  'open-order': { does: 'Open order', writes: ['order', 'answer'] },
  'see-photos': { does: 'See photos', writes: ['photos'] },
  'write-note': { does: 'Write note', writes: ['note'] },
  'send-voucher': { does: 'Send voucher', when: { answer: { eq: 'No refund' } }, writes: ['voucher'] },
};
const map = defineJourneyMap('desk', { pages: { desk: { actions: BUTTONS } } });
const session = map.createSession({ node: 'desk', state: { order: '', answer: '', photos: 0, note: '', voucher: '' } });

// with a plan: how much a voucher is worth. Here the code picks each next step
const ORDERS = { 'A-17': { answer: 'No refund', photos: 2, points: 120 }, 'B-20': { points: 40 } };
const plan = flowChart('Count points', (scope) => { scope.points = ORDERS[scope.$getArgs().order].points; }, 'points')
  .addDeciderFunction('Enough?', (scope) => decide(scope, [{ when: { points: { gte: 100 } }, then: 'ten', label: '100 points or more' }], 'five'), 'rule')
  .addFunctionBranch('ten', '10 euros', (scope) => { scope.voucher = '10 euros'; })
  .addFunctionBranch('five', '5 euros', (scope) => { scope.voucher = '5 euros'; })
  .end()
  .build();
const runs = []; // all runs of the plan. Each one carries the name of the press that started it, and that joins the two records
async function worth(order, press) {
  const executor = new FlowChartExecutor(plan);
  const decisions = controlDepRecorder();
  const rules = [];
  executor.attachCombinedRecorder(decisions);
  executor.attachFlowRecorder({ id: 'rules', onDecision: ({ evidence }) => { rules.push(...evidence.rules.filter(({ matched }) => matched).map(({ label }) => label)); } });
  await executor.run({ input: { order }, env: { traceId: 'desk', operationId: press } });
  const snapshot = executor.getSnapshot();
  runs.push({ snapshot, decisions, rules });
  return snapshot.sharedState.voucher;
}

// what the buttons of the app really do
let pressed; // the press that is at work. It holds one at a time: this script waits until a press has settled before it makes the next one
session.registerActions('desk', {
  handlers: {
    'open-order': () => session.updateState({ order: 'A-17', answer: ORDERS['A-17'].answer }),
    'see-photos': () => session.updateState({ photos: ORDERS['A-17'].photos }),
    'write-note': () => session.updateState({ note: 'Good customer' }),
    'send-voucher': async () => {
      const transitionId = pressed;
      session.updateState({ voucher: await worth(session.state().order, transitionId) }, { transitionId });
    },
  },
});
const press = async (id, source) => {
  const answer = session.fire(`desk.${id}`, { source });
  if (!answer.ok) return answer;
  pressed = answer.transition.id; // the code of the button begins only after this
  await answer.whenSettled;
  return answer;
};

// the agent is early, and the screen says no
const early = await press('send-voucher', 'agent');
// somebody else's voucher, so there are two runs to choose from. No other desk runs here: the name of its press is made up
await worth('B-20', 'another-desk.send-voucher#1');
for (const [id, source] of [['open-order', 'user'], ['see-photos', 'user'], ['write-note', 'user'], ['send-voucher', 'agent']]) await press(id, source);

// the way back on the screen
const log = session.commitLog().filter(({ trace }) => trace.length); // the first entry only says that the screen is there
const name = (id) => id.split('#')[0].replace('desk.', '');
const by = Object.fromEntries(session.transitions().map(({ id, cause }) => [id, cause.principal]));
const reads = new Map(log.map(({ runtimeStageId, trace }) => [runtimeStageId, [...new Set(trace.flatMap(({ readKeys }) => readKeys))]]));
const why = sliceForKey(session.commitLog(), 'voucher', (id) => reads.get(id) ?? []);
const back = flattenCausalDAG(why.root).map(({ runtimeStageId }) => runtimeStageId);
if (session.why('voucher').split('\n').slice(1).join() !== formatSlice(why).split('\n').slice(1).join()) throw new Error('The session gives another answer than the record.');

// and on into the plan: the run that carries the name of this press
const mine = runs.filter(({ snapshot }) => snapshot.correlation.operationId === back[0]);
if (mine.length !== 1) throw new Error(`${mine.length} runs carry the name ${back[0]}.`);
const [{ snapshot, decisions, rules }] = mine;
const whyThatMuch = sliceForKey(snapshot.commitLog, 'voucher', keysReadFromExecutionTree(snapshot.executionTree).lookup, { controlDeps: decisions.asLookup() });
const drawn = plan.toMermaid();

const record = {
  madeBy: 'record/trail.mjs',
  buttons: Object.fromEntries(Object.entries(BUTTONS).map(([id, { does }]) => [id, does])),
  early: { button: 'send-voucher', by: 'agent', ok: early.ok, reason: early.reason, needs: early.evidence.map(({ key, threshold }) => [key, threshold]) },
  presses: log.map(({ runtimeStageId, overwrite }) => ({ button: name(runtimeStageId), by: by[runtimeStageId], wrote: overwrite, allowedBy: reads.get(runtimeStageId) })),
  state: session.state(),
  says: formatSlice(why),
  behindTheVoucher: back.map(name),
  inside: {
    button: name(snapshot.correlation.operationId),
    boxes: Object.fromEntries([...drawn.matchAll(/^(\w+)\["(.+)"\]$/gm)].map(([, id, box]) => [id, box])),
    ran: snapshot.commitLog.map(({ runtimeStageId }) => name(runtimeStageId)),
    state: { points: snapshot.sharedState.points, voucher: snapshot.sharedState.voucher },
    rule: rules.join(),
    behind: flattenCausalDAG(whyThatMuch.root).map(({ runtimeStageId }) => name(runtimeStageId)),
    runs: runs.map((run) => ({ startedBy: run.snapshot.correlation.operationId, voucher: run.snapshot.sharedState.voucher })),
  },
};
console.log(JSON.stringify(record, null, 2));
if (process.argv.includes('--write')) writeFileSync(new URL('./trail.json', import.meta.url), JSON.stringify(record, null, 2) + '\n');
