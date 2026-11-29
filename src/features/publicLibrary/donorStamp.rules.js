// ===========================================
// PUBLIC LIBRARY - Donated-by stamps: how a donor's credit looks (pure). A stamp is the credit's words and, when the donor named a
// house, a small seal in that house's sign colours. The words are what the server publishes: "Donated by ‹name› · ‹house›",
// "Donated by ‹house›" or plain "Donated". (feature: public-library, see README.md)
// ===========================================

export const PLAIN = 'Donated';

// What the seal wears: a hanging board takes its board colour; iron, stone and bronze keep their own (the same looks as the house's sign)
const BOARDS = {
  black: ['#14161a', '#f1e8d0'], navy: ['#1b2c47', '#f1e8d0'], oxblood: ['#5a1f1c', '#f1e8d0'], forest: ['#1f3a2d', '#f1e8d0'], cream: ['#efe4c8', '#2a2218']
};
const LOOKS = {
  iron: { bg: '#e7e1d3', ink: '#1d1d1f', ring: '#1d1d1f' },
  stone: { bg: '#dcd7cb', ink: '#4a4740', ring: '#8b867b' },
  bronze: { bg: '#7b5b34', ink: '#ecdcb2', ring: '#6aa592' }
};

// seal: { initials, style, colour } as the server sends it (or null). -> { initials, style, bg, ink, ring } or null
export function sealLook(seal) {
  if (!seal || typeof seal !== 'object') return null;
  const initials = String(seal.initials || '').replace(/[^\p{L}]/gu, '').slice(0, 3).toUpperCase();
  if (!initials) return null;
  const style = ['hanging', 'iron', 'stone', 'bronze'].includes(seal.style) ? seal.style : 'hanging';
  if (style === 'hanging') {
    const [bg, ink] = BOARDS[seal.colour] || BOARDS.black;
    return { initials, style, bg, ink, ring: ink };
  }
  return { initials, style, ...LOOKS[style] };
}

// text: the credit's words (empty: none given). seal: as above. -> { text, seal: look | null, plain } or null when there is nothing to stamp
export function donorStamp({ text = '', seal = null } = {}) {
  const words = String(text || '').trim();
  if (!words) return null;
  return { text: words, seal: sealLook(seal), plain: words === PLAIN };
}
