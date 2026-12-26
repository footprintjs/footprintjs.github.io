/* A small desk for refunds, as it was before anybody thought of a trail: what it knows, what its buttons do, and the buttons.
   Nothing in this file knows that somebody takes notes. */
import { worth } from './voucher.js';

const ORDERS = { 'A-17': { answer: 'No refund', photos: 2 } };

// the model: what the desk knows, and who wants to hear when it changes
export const desk = { order: '', answer: '', photos: 0, note: '', voucher: '' };
const listeners = [];
export const onChange = (listener) => { listeners.push(listener); };
function change(what) {
  Object.assign(desk, what);
  for (const listener of listeners) listener(what);
}

// the controller: what the buttons do
export const openOrder = () => change({ order: 'A-17', answer: ORDERS['A-17'].answer });
export const seePhotos = () => change({ photos: ORDERS['A-17'].photos });
export const writeNote = () => change({ note: 'Good customer' });
export const sendVoucher = async () => change({ voucher: await worth(desk.order) });

// the view: each button calls its function when somebody clicks it
function button(name, does) {
  const one = document.body.appendChild(document.createElement('button'));
  one.textContent = name;
  one.addEventListener('click', () => does());
}
button('Open order', openOrder);
button('See photos', seePhotos);
button('Write note', writeNote);
button('Send voucher', sendVoucher);
