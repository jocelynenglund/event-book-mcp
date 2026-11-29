// ===========================================
// HOUSE - Deed Form: what the Deed of Establishment says while it is being filled in: the sentence's fields (taken from what the
// person has typed so far, else from the house already signed for, else the defaults), the initials, the style and (for a hanging
// board) the colour chosen, the sign as it would look, the date, whether it can be signed yet, and whether it has been.
// (feature: house, see README.md)
// ===========================================

import { currentHouse, decideEstablishHouse, autoLetters, cleanLetters, styleOf, COLOURS, STYLES, DEFAULT_STYLE, DEFAULT_TOP_LINE, DEFAULT_TRADE_LINE, NAME_MAX, TOP_LINE_MAX, TRADE_LINE_MAX, SIGNATURE_MAX } from './house.rules.js';
import { faceOf } from './seal.rules.js';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const dateText = today => { const [y, m, d] = String(today || '').split('-').map(Number); return y && m && d ? `${d} ${MONTHS[m - 1]} ${y}` : ''; };

// history: the house's own events. today: 'YYYY-MM-DD'. oldestBookYear: the year of the oldest book on this device (or null).
// draft: what has been typed so far { name, topLine, tradeLine, established, mark, style, colour, signedBy, signed }, each only once touched.
// -> { stage: 'open' | 'signed', title, register, fields, limits, placeholders, mark, letters, style, styles, colour, colours, showColours, preview, date, canSign, why }
export function deedForm(history, { today, oldestBookYear = null, draft = {} } = {}) {
  const house = currentHouse(history);
  const thisYear = Number(String(today || '').slice(0, 4)) || new Date().getFullYear();
  const pick = (key, fallback) => draft[key] !== undefined ? draft[key] : fallback;

  const name = pick('name', house ? house.name : '');
  const topLine = pick('topLine', house ? house.topLine : DEFAULT_TOP_LINE);
  const tradeLine = pick('tradeLine', house ? house.tradeLine : DEFAULT_TRADE_LINE);
  const established = String(pick('established', house ? (house.established ?? '') : (oldestBookYear || thisYear)));
  const colour = pick('colour', house ? house.colour : 'black');
  const style = pick('style', house ? styleOf(house) : DEFAULT_STYLE);
  const signedBy = pick('signedBy', house ? house.signedBy : '');

  // The initials: the name's own unless edited (a signed house's own letters stay, unless they were only the name's)
  const kept = house?.mark?.kind === 'letters' && cleanLetters(house.mark.letters) !== autoLetters(house.name) ? house.mark : null;
  const chosen = draft.mark !== undefined ? draft.mark : (kept || { kind: 'letters', letters: '' });
  const letters = cleanLetters(chosen.letters) || autoLetters(name);
  const mark = { kind: 'letters', letters };

  const colours = COLOURS.map(c => ({ id: c.id, label: c.label, board: c.board, on: c.id === colour }));
  const styles = STYLES.map(s => ({ id: s.id, label: s.label, on: s.id === style }));

  const decision = decideEstablishHouse(history, { name, topLine, tradeLine, established, mark, style, colour, signedBy, at: today });
  const year = /^\d{4}$/.test(established.trim()) ? Number(established) : null;
  return {
    stage: draft.signed ? 'signed' : 'open',
    title: 'Deed of Establishment',
    register: 'No. 0001 · Register of publishing houses',
    fields: { name, topLine, tradeLine, established, signedBy },
    limits: { name: NAME_MAX, topLine: TOP_LINE_MAX, tradeLine: TRADE_LINE_MAX, signedBy: SIGNATURE_MAX },
    placeholders: { name: 'Name of the house', topLine: 'BOOK HOUSE', tradeLine: 'EVENT MODEL PUBLISHER', established: String(thisYear), signedBy: 'Your name' },
    mark, letters, style, styles, colour, colours,
    showColours: style === 'hanging',       // a board's paint matters only to the hanging board
    preview: faceOf({ style, name, topLine, tradeLine, established: year, colour, mark }),
    date: dateText(today),
    canSign: !decision.refused,
    // Said only once there is a name and a signature (an empty field needs no scolding)
    why: decision.refused && name.trim() && signedBy.trim() ? decision.refused : ''
  };
}
