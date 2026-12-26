/* What comes beside the app, so that each press leaves a print (the interaction trail pattern). The app stays as it is. */
import { defineJourneyMap, serveToAgent } from 'hcifootprint';
import { watchPage } from 'hcifootprint/sensor';
import { desk, onChange, openOrder, seePhotos, sendVoucher, writeNote } from './app.js';
import { startedBy } from './voucher.js';

// 1. A name for each button. It says which button on the page that is and, where you need it, when an agent may press it. For people the app decides, as before. It does not say in which order.
const on = (name) => ({ kind: 'element', locator: { role: 'button', name }, actuation: 'click' });
export const BUTTONS = {
  'open-order': { does: 'Open order', binding: on('Open order'), writes: ['order', 'answer'] },
  'see-photos': { does: 'See photos', binding: on('See photos'), writes: ['photos'] },
  'write-note': { does: 'Write note', binding: on('Write note'), writes: ['note'] },
  'send-voucher': { does: 'Send voucher', when: { answer: { eq: 'No refund' } }, binding: on('Send voucher'), writes: ['voucher'] },
};
export const session = defineJourneyMap('desk', { pages: { desk: { actions: BUTTONS } } }).createSession({ node: 'desk', state: { ...desk } });

// 2. Your own functions under these names. An agent asks for a name, and your function runs.
session.registerActions('desk', { handlers: { 'open-order': openOrder, 'see-photos': seePhotos, 'write-note': writeNote, 'send-voucher': sendVoucher } });
export const agentsDoor = serveToAgent(session);

// 3. Listeners that take notes: one hears the clicks of people, the other what changes in the app.
watchPage(session, { root: document.body });
onChange((what) => session.updateState(what));

// One button starts a plan. Its run gets the name of the press that is at work, so the two records are joined.
startedBy(() => session.transitions().at(-1).id);
