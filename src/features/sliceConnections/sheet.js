// SLICE CONNECTIONS - taps in the board sheet that belong to this feature (the slice menu's Show connections); true when handled
import { hideAllSheets } from '../../ui/sheets.js';
import { holdConnections } from './sliceConnections.focus.js';

export function onSheetAction(a, t) {
  if (a !== 'show-connections') return false;
  hideAllSheets();
  holdConnections(t.dataset.slice);
  return true;
}
