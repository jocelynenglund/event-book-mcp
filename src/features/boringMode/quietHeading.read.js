// ===========================================
// BORING MODE - Quiet Heading (SV): the house's name as a plain heading with its year. No house named: nothing at all
// (the deed stays reachable from About's register). history: the house's own events.
// -> { shown, name, est: "est. 2026" | '' } (feature: boring-mode, see README.md)
// ===========================================

import { currentHouse } from '../house/house.rules.js';

export function quietHeading(history) {
  const house = currentHouse(history);
  if (!house || !house.name) return { shown: false, name: '', est: '' };
  return { shown: true, name: house.name, est: house.established ? `est. ${house.established}` : '' };
}
