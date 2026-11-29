// ===========================================
// MODEL JSON - The taps (feature: model-json)
// ☰ → Export… → JSON saves the clean model; a .json that says it is one, picked in ☰ → Import…, becomes a new book.
// ===========================================

import { getCurrentModelId } from '../../core/eventStore.js';
import { showToast } from '../../ui/toast.js';
import { render, showOutline } from '../../ui/feed.js';
import { exportModelJson, importModelJson, looksLikeModelJson } from './modelJson.command.js';

export { looksLikeModelJson };

const slug = s => String(s || '').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

// ☰ → Export… → JSON
export function exportModelJsonFile() {
  const model = exportModelJson();
  if (!model.chapters.length) { showToast('Nothing to export yet'); return; }
  const url = URL.createObjectURL(new Blob([JSON.stringify(model, null, 2) + '\n'], { type: 'application/json' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = `${slug(model.name) || 'model'}.model.json`;
  a.click();
  URL.revokeObjectURL(url);
  showToast('Exported as JSON');
}

// A parsed clean model picked in ☰ → Import…: a new book, opened. Returns true when a book was made
export function importModelJsonFile(json, fileName) {
  let result;
  try { result = importModelJson({ json, fileName }); } catch (err) { showToast("Couldn't import that model"); return false; }
  if (result.refused) { showToast(result.refused); return false; }
  render();
  showOutline();
  const left = result.skippedLines.length;
  showToast(`Imported as a new model (${result.counts.slices} slices, ${result.counts.scenarios} scenarios${left ? `; ${left} lines kept out` : ''})`);
  return getCurrentModelId() === result.id;
}
