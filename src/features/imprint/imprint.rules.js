// ===========================================
// IMPRINT - the rules (pure: a book's own events and the house in, a decision or a plain value out) (feature: imprint, see README.md)
// SC: Stamp Imprint · a book carries its press's mark: ImprintStamped {house, houseId, initials, style, colour, established, at}.
// Only the house's name and initials travel with the book, never who signed the deed. Several stamps may sit in one history
// (a copy taken by another house is stamped again); the newest wins.
// ===========================================

export const ImprintEventTypes = { ImprintStamped: 'ImprintStamped' };

const STYLES = ['hanging', 'iron', 'stone', 'bronze'];
const norm = name => String(name ?? '').trim().replace(/\s+/g, ' ').toLowerCase();

// The initials the house's sign carries (its mark's letters, else the first letters of its name's words)
export function initialsOf(house) {
  const letters = house?.mark?.kind === 'letters' ? [...String(house.mark.letters || '')].filter(c => /\p{L}/u.test(c)).slice(0, 3).join('') : '';
  if (letters) return letters.toUpperCase();
  const words = String(house?.name || '').trim().split(/\s+/).filter(w => w && !['the', 'and', '&', 'of'].includes(w.toLowerCase()));
  return words.slice(0, 3).map(w => (w.match(/\p{L}/u) || [''])[0]).join('').toUpperCase();
}

// The book's imprint now: the newest ImprintStamped (its data), or null
export function currentImprint(history) {
  const all = (history || []).filter(e => e.type === ImprintEventTypes.ImprintStamped && e.data?.house);
  return all.length ? all[all.length - 1].data : null;
}

// Is this book already stamped by this house (the newest stamp is its)?
export const stampedBy = (history, house) => !!house && norm(currentImprint(history)?.house) === norm(house.name);

// The house's identity: the day its first deed was signed (the deed's own time, which no amendment changes)
export const houseIdOf = house => String(house?.houseId || house?.at || '');

// Is the book's newest stamp THIS house's? By house id when the stamp carries one (a renamed house is still itself); a stamp from before
// ids existed has only a name and a year, so those must match. No house of your own: never yours.
export function isOwnStamp(imprint, house) {
  if (!imprint || !house?.name) return false;
  const id = houseIdOf(house);
  if (imprint.houseId) return !!id && imprint.houseId === id;
  const year = Number.isInteger(house.established) ? house.established : null;
  return norm(imprint.house) === norm(house.name) && (imprint.established ?? null) === year;
}

// Stamp Imprint: the house now (null when none is named yet) goes onto the book. Refused with no house, or when the
// book's newest stamp is already this house's. Another house later appends a new one.
export function decideStampImprint(history, { house, at }) {
  if (!house?.name) return { refused: 'Name your house first' };
  if (stampedBy(history, house)) return { refused: 'This book already carries your press' };
  const established = Number.isInteger(house.established) ? house.established : null;
  const style = STYLES.includes(house.style) ? house.style : 'hanging';
  return { event: { type: ImprintEventTypes.ImprintStamped, data: { house: String(house.name).trim().replace(/\s+/g, ' '), ...(houseIdOf(house) ? { houseId: houseIdOf(house) } : {}), initials: initialsOf(house), style, colour: house.colour || 'black', established, at } } };
}
