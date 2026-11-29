// ===========================================
// COMPONENT SNAPSHOTS - The sticky's sheet in a build book: what is drawn on its screen, small, and a tap for the large one.
// Composes the two parts from their views; the sheet (readOnly/sheet.js) calls looksSection for the sticky and wireLooks on its root.
// ===========================================

import { projectState } from '../../core/projections.js';
import { openBoardSheet } from '../board/sheets/shared.js';
import { stickyLooks } from './screenComponents.read.js';
import { componentLook } from './componentLook.read.js';
import { screenComponentsStrip, componentLookLarge } from './componentSnapshots.parts.js';

// The strip for a sticky of the open book: '' when it has none (a plan, or a sticky no snapshot is of)
export const looksSection = elementId => screenComponentsStrip(stickyLooks(elementId), { tappable: true, heading: 'Drawn on this screen' });

// A tap on a small rendering opens the large one
function showLook(key) {
  const view = componentLook(projectState(), key);
  if (view) openBoardSheet(componentLookLarge(view));
}

// Wire the renderings in a sheet's root
export function wireLooks(root) {
  root?.querySelectorAll?.('[data-snapshot-open]').forEach(b => b.addEventListener('click', () => showLook(b.dataset.snapshotOpen)));
}
