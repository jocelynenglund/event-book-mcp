// ===========================================
// HOUSE - House Register: what the house's register says: its events oldest first, one typed line each (established, rehung, renamed
// by amendment, wording changed), or that no house is established yet. (feature: house, see README.md)
// ===========================================

import { HouseEventTypes, STYLES, colourById } from './house.rules.js';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const shortDate = at => { const [y, m, d] = String(at || '').slice(0, 10).split('-').map(Number); return y && m && d ? `${d} ${MONTHS[m - 1]} ${y}` : ''; };
const styleWord = { hanging: 'hanging board', iron: 'wrought iron', stone: 'carved stone', bronze: 'cast bronze' };
const styleName = style => styleWord[STYLES.some(s => s.id === style) ? style : 'hanging'];

// history: the house's own events. -> { title, state: 'empty' | 'listed', empty, lines: [{ key, kind, date, text }] }
export function houseRegister(history) {
  const events = (history || []).filter(e => Object.values(HouseEventTypes).includes(e.type));
  const first = events.findIndex(e => e.type === HouseEventTypes.HouseEstablished);
  if (first < 0) {
    return { title: 'The house register', state: 'empty', empty: { text: 'No house established yet', button: 'Name your house ✎' }, lines: [] };
  }
  let name = '', amendments = 0, deeds = 0;
  const lines = [];
  events.forEach((e, i) => {
    if (i < first) return;
    const d = e.data || {};
    const date = shortDate(d.at || e.timestamp || e.at);
    const put = (kind, ...text) => lines.push({ key: `${kind}-${i}`, kind, date, text: [date, ...text].filter(Boolean).join(' · ') });
    if (e.type === HouseEventTypes.HouseEstablished) {
      name = d.name || '';
      const again = deeds++ > 0;
      put(again ? 'resigned' : 'established', again ? 'Re-signed' : 'Established', name, d.signedBy ? `signed by ${d.signedBy}` : '', d.established ? `est. ${d.established}` : '');
    } else if (e.type === HouseEventTypes.SignRehung) {
      const colour = !d.style || d.style === 'hanging' ? ` (${colourById(d.colour).label.toLowerCase()})` : '';
      put('rehung', `The sign rehung: ${styleName(d.style)}${colour}`);
    } else if (e.type === HouseEventTypes.HouseRenamed) {
      name = d.name || name;
      put('renamed', `Amendment No. ${++amendments}: renamed ${d.name}${d.initials ? ` (${d.initials})` : ''}`);
    } else if (e.type === HouseEventTypes.SignWordingChanged) {
      put('wording', `Wording changed: ${[d.topLine, d.tradeLine].filter(Boolean).join(' / ') || 'no words'}`);
    }
  });
  return { title: `Register of ${name || 'the house'}`, state: 'listed', empty: null, lines };
}
