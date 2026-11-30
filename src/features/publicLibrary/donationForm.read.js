// ===========================================
// PUBLIC LIBRARY - Donation Form: what the "Donate to the public library" sheet says of one book: the form (title, a note for the
// librarian, how to be credited with a live stamp), or why it can't be donated now: signed out, not kept on the server, already
// waiting, or three waiting. (feature: public-library, see README.md)
// ===========================================

import { donorStamp, PLAIN } from './donorStamp.rules.js';
import { PUBLIC_NOTE } from '../screenPictures/pictureSheet.read.js'; // feature: screen-pictures

export const TITLE_MAX = 80, NOTE_MAX = 200, WAITING_MAX = 3;
export const NAME_CREDIT_MAX = 60, HOUSE_CREDIT_MAX = 32;

// What the donor is credited by: the publishing house they have named (null when there is none: anonymous, and a nudge to name one)
const houseOf = h => {
  const name = String(h?.name || '').trim().slice(0, HOUSE_CREDIT_MAX);
  if (!name) return null;
  const by = String(h.signedBy || '').trim().slice(0, NAME_CREDIT_MAX);
  return { name, by, initials: h.mark?.letters || '', style: h.style, colour: h.colour };
};

// The three ways to be credited, the stamp each would leave (the preview), and what is sent for the chosen one.
// choice: what the donor picked ('name-house', 'house', 'anonymous'; none: name and house when there is a house, else anonymous)
function creditChoice(house, choice, canNameHouse) {
  const seal = house && { initials: house.initials, style: house.style, colour: house.colour };
  const options = [
    { key: 'name-house', label: 'Name and house', enabled: !!(house && house.by), words: house?.by ? `Donated by ${house.by} · ${house.name}` : '' },
    { key: 'house', label: 'House only', enabled: !!house, words: house ? `Donated by ${house.name}` : '' },
    { key: 'anonymous', label: 'Anonymous', enabled: true, words: PLAIN }
  ];
  const fallback = options[0].enabled ? 'name-house' : 'anonymous';
  const chosen = options.find(o => o.key === choice && o.enabled)?.key || fallback;
  const payload = chosen === 'name-house' ? { kind: chosen, name: house.by, house: house.name, initials: house.initials, style: house.style, colour: house.colour }
    : chosen === 'house' ? { kind: chosen, house: house.name, initials: house.initials, style: house.style, colour: house.colour }
    : { kind: 'anonymous' };
  return {
    label: 'Credit', chosen,
    options: options.map(o => ({ ...o, checked: o.key === chosen })),
    stamp: donorStamp({ text: options.find(o => o.key === chosen).words, seal: chosen === 'anonymous' ? null : seal }),
    nudge: house || !canNameHouse ? null : { label: 'Name your house to be credited ✎' },
    payload,
    // The librarian is told the donor's name only when the donor chose to give it ("A friend" otherwise)
    donorName: chosen === 'name-house' ? house.by : ''
  };
}

// name: the book's name. kept: kept on the server. signedIn. serverId: the book's id there. house: the donor's publishing house (the
// deed's words: name, signedBy, mark, style, colour), or null. choice: the credit picked so far. title, note: what was typed so far.
// mine: GET /donations/mine (the donor's donations; [] when not reached).
// -> { state: 'signed-out' | 'not-kept' | 'waiting' | 'full' | 'ready', name, title, note, credit, line, warning, goesPublic, button, limits }
export function donationForm({ name = '', kept = false, signedIn = false, serverId = '', house = null, canNameHouse = false, choice = '', title = name, note = '', mine = [], pictures = 0 } = {}) {
  const list = Array.isArray(mine) ? mine : [];
  const base = {
    name, title, note, credit: creditChoice(houseOf(house), choice, canNameHouse), line: '', button: 'Donate', limits: { title: TITLE_MAX, note: NOTE_MAX },
    warning: 'Anyone can read this book. Check it has no real names or work details.',
    goesPublic: 'The model, its scenarios and Pad · not comments, not who wrote what.',
    picturesNote: pictures > 0 ? PUBLIC_NOTE : null // feature: screen-pictures
  };
  if (!signedIn) return { ...base, state: 'signed-out', line: 'Sign in to your library first: a donation is made from it.' };
  if (!kept) return { ...base, state: 'not-kept', line: 'Keep this book on the server first: a donation is made from your library.' };
  if (list.some(d => d.modelId === serverId && d.status === 'waiting'))
    return { ...base, state: 'waiting', line: 'This book is already waiting for the librarian: you can donate it again once they have decided.' };
  if (list.filter(d => d.status === 'waiting').length >= WAITING_MAX)
    return { ...base, state: 'full', line: `You have ${WAITING_MAX} books waiting already: wait for the librarian.` };
  const again = list.some(d => d.modelId === serverId && d.status === 'accepted');
  return { ...base, state: 'ready', button: again ? 'Donate an update' : 'Donate',
    line: again ? 'This book is on the Donated shelf. An update is a new donation: the librarian decides, and the old one stays until then.' : '' };
}
