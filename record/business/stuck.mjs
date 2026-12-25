/* An order gets stuck, and the shop itself finds out why. The page of Smallbusiness shows only what this run gives back.
   Three libraries work together: footprintjs runs the order, foottrace walks back over its record, and Smallbusiness asks
   the owner, waits, and hands the shop one key for each case. The rest belongs to the shop, and is played here: the two
   carriers, the orders, the rule that names the cause, the words for the owner, and the list that stops a second yes.
   Run it with `npm install && npm run record` in this folder. It writes stuck.json. */
import { readFileSync, writeFileSync } from 'node:fs';
import { decide, flowChart, FlowChartExecutor } from 'footprintjs';
import { controlDepRecorder } from 'footprintjs/trace';
import { keysReadFromExecutionTree, sliceForKey, sliceToJSON } from 'foottrace';
import { ownerRunbookChart } from 'smallbusiness-footprint/runbooks';

// the shop's own parts: two carriers, and what became of the order
const carriers = {
  first: { asked: 0, prices: async () => { carriers.first.asked += 1; return []; } },
  second: { asked: 0, prices: async () => { carriers.second.asked += 1; return [{ service: 'Two days', cents: 690 }]; } },
};
const orders = new Map([['order-1', { status: 'new' }]]);

// 1. the order runs, step by step
const checkout = flowChart('Order', (s) => { s.order = { id: 'order-1', item: 'Lavender candle', cents: 5400 }; }, 'order')
  .addFunction('Paid', (s) => { s.paid = s.order.cents; }, 'paid')
  .addFunction('Delivery price', async (s) => { s.prices = (await carriers.first.prices(s.order.id)).length; }, 'price')
  .addDeciderFunction('Can it go?', (s) => decide(s, [{ when: { prices: { gt: 0 } }, then: 'sent', label: 'There is a price' }], { branch: 'stuck', label: 'No price' }), 'can-go')
  .addFunctionBranch('sent', 'Sent', (s) => { s.status = 'sent'; })
  .addFunctionBranch('stuck', 'Stuck', (s) => { s.status = 'stuck'; })
  .setDefault('stuck').end().build();
const run = new FlowChartExecutor(checkout);
const control = controlDepRecorder();
const ran = [];
run.attachCombinedRecorder(control);
run.attachFlowRecorder({ id: 'ran', onStageExecuted: ({ traversalContext }) => ran.push(traversalContext.stageId) });
await run.run();
const { commitLog, executionTree, sharedState } = run.getSnapshot();
orders.get('order-1').status = sharedState.status;

// 2. the shop walks back from "stuck", over the record alone
const back = sliceToJSON(sliceForKey(commitLog, 'status', keysReadFromExecutionTree(executionTree), { controlDeps: control.asLookup() }));

// 3. what the shop knows about such a case: one finding, one thing to do, and the words for the owner
const book = { id: 'stuck-orders', version: '1', actions: { 'no-price': 'ask-second-carrier' } };
const words = { 'no-price': 'The carrier sent no price for this address.', 'ask-second-carrier': 'Ask the second carrier?' };
const target = { tenant: 'shop', incident: 'incident-1', subject: 'order-1' };
const isStuck = () => orders.get('order-1').status === 'stuck';
// the finding comes from the way back: it leads to the step that asked for a price, and that step got none
const noPrice = Object.values(back.nodes).some(({ stageId }) => stageId === 'price') && sharedState.prices === 0;
// the shop's own list: what it did already, by the key that Smallbusiness hands it for each case
const done = new Set();
const ports = {
  inspect: async () => (isStuck() && noPrice ? 'no-price' : null),
  applyOnce: async ({ operationKey }) => {
    if (done.has(operationKey)) return 'already-applied';
    if (!isStuck()) return 'stale';
    const [price] = await carriers.second.prices();
    if (!price) return 'unknown';
    done.add(operationKey);
    Object.assign(orders.get('order-1'), { status: 'sent', price });
    return 'applied';
  },
};
const asks = new FlowChartExecutor(ownerRunbookChart(book, target, ports));
await asks.run();
if (!asks.isPaused()) throw new Error('It did not wait for the owner.');
const checkpoint = JSON.parse(JSON.stringify(asks.getCheckpoint()));
const { finding, action } = checkpoint.pauseData;
const beforeYes = { ...orders.get('order-1'), secondCarrierAsked: carriers.second.asked };

// 4. the owner answers: for another order, then for this one, and then once more
const answers = [];
for (const [what, incident] of [['says yes to another case', 'incident-2'], ['says yes', 'incident-1'], ['taps yes again', 'incident-1']]) {
  const before = carriers.second.asked;
  const goesOn = new FlowChartExecutor(ownerRunbookChart(book, target, ports));
  await goesOn.resume(checkpoint, { decision: 'approve', incident, action });
  answers.push({ what, outcome: goesOn.getSnapshot().sharedState.outcome, order: orders.get('order-1').status, carrierAsked: carriers.second.asked - before });
}

const versionOf = (name) => JSON.parse(readFileSync(new URL(`./node_modules/${name}/package.json`, import.meta.url), 'utf8')).version;
const record = {
  madeBy: 'record/business/stuck.mjs', libraries: ['footprintjs', 'foottrace', 'smallbusiness-footprint'].map((name) => `${name} ${versionOf(name)}`).join(', '),
  ran, prices: sharedState.prices, status: sharedState.status,
  back, asked: { finding, action, says: words[finding], asks: words[action] }, beforeYes, answers, order: orders.get('order-1'), secondCarrierAsked: carriers.second.asked,
};
console.log(JSON.stringify(record, null, 2));
if (process.argv.includes('--write')) writeFileSync(new URL('./stuck.json', import.meta.url), JSON.stringify(record, null, 2) + '\n');
