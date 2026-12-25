/* A dress comes back to a small shop. The page of Smallbusiness shows only what this run gives back.
   The shop's own parts are played here in memory: its storage, and a bank that does not answer the first time.
   Run it with `npm install && npm run record` in this folder. It writes shop.json. */
import { writeFileSync } from 'node:fs';
import { DEFAULT_AFTER_SALES_POLICY } from 'smallbusiness-footprint/aftersales';
import { createAfterSalesService } from 'smallbusiness-footprint/aftersales/runtime';

const DAY = 24 * 60 * 60 * 1000;
const today = '2026-12-24T10:00:00.000Z';
const delivered = '2026-12-16T10:00:00.000Z';
const price = 4800;

// the shop's storage: one order, and the cases about it
const order = {
  storeId: 'shop', orderId: 'order-1', version: 0, status: 'delivered', deliveredAt: delivered, fulfillmentLocked: false,
  items: [{ lineId: 'dress', productId: 'dress', color: 'red', size: 'M', quantity: 1, unitPriceCents: price, tracked: true }],
  payment: { provider: 'bank', paymentId: 'payment-1', currency: 'USD', mode: 'test', capturedCents: price, refundedCents: 0 },
  refundReservedCents: 0, allocatedQuantities: {},
};
const cases = new Map();
const save = (record) => { cases.set(record.caseId, structuredClone(record)); return structuredClone(record); };
const checked = ({ caseId }, expected) => { const old = cases.get(caseId); if (old?.version !== expected) throw new Error('The case changed'); return old; };
const repository = {
  getOrder: async () => structuredClone(order),
  getCase: async (id) => structuredClone(cases.get(id)),
  findCase: async (_order, requestId) => structuredClone([...cases.values()].find((one) => one.requestId === requestId)),
  createCase: async ({ record }) => { order.version += 1; order.allocatedQuantities = Object.fromEntries(record.items.map(({ lineId, quantity }) => [lineId, quantity])); return save(record); },
  saveCase: async ({ record, expectedVersion }) => { checked(record, expectedVersion); return save(record); },
  prepareRefund: async ({ record, expectedVersion }) => { checked(record, expectedVersion); order.version += 1; order.refundReservedCents += record.refund.amountCents; return save(record); },
  completeRefund: async ({ record, expectedVersion }) => {
    checked(record, expectedVersion);
    if (record.refund.status === 'SUCCEEDED') { order.version += 1; order.refundReservedCents -= record.refund.amountCents; order.payment.refundedCents += record.refund.amountCents; }
    return save(record);
  },
  restock: async ({ record, expectedVersion }) => { checked(record, expectedVersion); return save(record); },
};

// the bank: it takes the first order to pay back, and its answer gets lost
const bank = { toldToPay: 0, askedAbout: 0, paidOut: 0 };
let paid;
const payments = {
  getPayment: async () => structuredClone(order.payment),
  refund: async ({ paymentId, idempotencyKey, amountCents, currency }) => {
    bank.toldToPay += 1;
    bank.paidOut += amountCents;
    paid = { provider: 'bank', refundId: 'refund-1', paymentId, idempotencyKey, amountCents, currency, mode: 'test', status: 'succeeded' };
    throw new Error('No answer');
  },
  findRefund: async () => { bank.askedAbout += 1; return structuredClone(paid); },
  retrieveRefund: async () => structuredClone(paid),
};

const traces = [];
let ids = 0;
const service = createAfterSalesService({
  storeId: 'shop', repository, payments, now: () => today, generateId: () => `case-${++ids}`,
  authorizer: (action, { role }) => role === 'owner' || action === 'request', onTrace: (trace) => { traces.push(trace); },
});
const customer = { actorId: 'customer-1', role: 'customer' };
const owner = { actorId: 'owner-1', role: 'owner' };

const told = [];
const says = async (who, what, does) => {
  const before = { ...bank };
  let state; let refused;
  try { ({ state } = await does()); } catch (error) { refused = { code: error.code, message: error.message }; }
  const trace = traces.at(-1);
  told.push({ who, what, ...(refused ? { refused } : { state }), decisions: trace.decisions, ran: trace.stages, toldTheBankToPay: bank.toldToPay - before.toldToPay, askedTheBank: bank.askedAbout - before.askedAbout });
};
const now = () => cases.get('case-1').version;
const act = (who, action, more = {}) => service.action({ action, caseId: 'case-1', expectedVersion: now(), ...more }, who);

await says('customer', 'asks to send the dress back', () => service.request({ orderId: 'order-1', requestId: 'request-1', kind: 'return', items: [{ lineId: 'dress', quantity: 1 }], unworn: true, tagsAttached: true }, customer));
await says('customer', 'tries to say yes for the owner', () => act(customer, 'approve'));
await says('owner', 'asks to pay back before saying yes', () => act(owner, 'refund', { amountCents: price }));
await says('owner', 'says yes', () => act(owner, 'approve'));
await says('owner', 'has the dress back, and it is fine', () => act(owner, 'receive', { accepted: true }));
await says('owner', 'pays back, and the bank does not answer', () => act(owner, 'refund', { amountCents: price }));
await says('owner', 'presses pay back again', () => act(owner, 'refund', { amountCents: price }));

const record = {
  madeBy: 'record/business/shop.mjs', library: 'smallbusiness-footprint 4.0.0',
  order: { daysSinceDelivery: Math.round((Date.parse(today) - Date.parse(delivered)) / DAY), price }, policy: DEFAULT_AFTER_SALES_POLICY,
  told, bank,
};
console.log(JSON.stringify(record, null, 2));
if (process.argv.includes('--write')) writeFileSync(new URL('./shop.json', import.meta.url), JSON.stringify(record, null, 2) + '\n');
