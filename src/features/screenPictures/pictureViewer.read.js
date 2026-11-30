// ===========================================
// SCREEN PICTURES - Picture Viewer (SV): a screen's picture at the size it is kept, with what it is and, when the book can be changed here,
// the way to replace or remove it. editable: the book can be changed on this device. null when the screen has no picture.
// -> { key, name, src, width, height, size: "54 KB", added: "2026-11-30" | null, editable }
// ===========================================

import { projectState } from '../../core/projections.js';

export function pictureViewer(state, elementId, { editable = false } = {}) {
  const el = state.elements?.[elementId], p = el?.type === 'screen' && state.screenshots?.[elementId];
  if (!p) return null;
  return { key: elementId, name: el.name, src: p.dataUrl, width: p.width, height: p.height, size: `${Math.max(1, Math.round(p.bytes / 1024))} KB`, added: p.at ? String(p.at).slice(0, 10) : null, editable: !!editable };
}

// The same for the open book (the sheet's own replay)
export const pictureViewerNow = (elementId, opts) => pictureViewer(projectState(), elementId, opts);
