// ===========================================
// HOUSE - Amendment Form: what an amendment to the Deed of Establishment says while it is being filled in: its number, the name
// the house shall henceforth be known as, the mark it bears, the signature and the date, the sign as it would look, whether it can be
// signed yet, and whether it has been. (feature: house, see README.md)
// ===========================================

import { currentHouse, amendmentCount, decideRenameHouse, lettersOf, autoLetters, cleanLetters, styleOf, NAME_MAX, SIGNATURE_MAX } from './house.rules.js';
import { faceOf } from './seal.rules.js';
import { dateText } from './deedForm.read.js';

// history: the house's own events. today: 'YYYY-MM-DD'. draft: what has been typed so far { name, mark, signedBy, signed }.
// -> { stage: 'open' | 'signed', no, title, subtitle, was, fields, limits, placeholders, letters, preview, date, canSign, why }
export function amendmentForm(history, { today, draft = {} } = {}) {
  const house = currentHouse(history) || {};
  const pick = (key, fallback) => draft[key] !== undefined ? draft[key] : fallback;
  const name = pick('name', house.name || '');
  const signedBy = pick('signedBy', '');
  // The initials follow the name, unless they were typed, or the house's own were never the name's
  const own = lettersOf(house);
  const kept = own && own !== autoLetters(house.name) ? own : '';
  const letters = cleanLetters((draft.mark || {}).letters) || kept || autoLetters(name);
  const no = amendmentCount(history) + (draft.signed ? 0 : 1);
  const decision = decideRenameHouse(history, { name, initials: letters, signedBy, at: today });
  return {
    stage: draft.signed ? 'signed' : 'open',
    no,
    title: `AMENDMENT No. ${no}`,
    subtitle: 'to the Deed of Establishment',
    was: draft.was ?? house.name ?? '',
    fields: { name, signedBy },
    limits: { name: NAME_MAX, signedBy: SIGNATURE_MAX },
    placeholders: { name: 'New name of the house', signedBy: 'Your name' },
    letters,
    preview: faceOf({ ...house, style: styleOf(house), name, mark: { kind: 'letters', letters } }),
    date: dateText(today),
    canSign: !decision.refused,
    // Said only once there is a name and a signature (an empty field needs no scolding)
    why: decision.refused && name.trim() && signedBy.trim() ? decision.refused : ''
  };
}
