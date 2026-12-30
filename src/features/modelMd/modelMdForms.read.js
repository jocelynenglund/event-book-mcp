// ===========================================
// MODEL.MD - Paste Form (SV) and Export Format (SV): the words on the import sheet and the Export format
// ===========================================

import { projectState } from '../../core/projections.js';
import { exportModelMd } from './modelMd.command.js';

export const FORMAT_PAGE = 'adventvibes.itsybit.se/event-model.md';

export const pasteForm = () => ({
  hint: `A file (an Event Book model, a plan, a test export, a Markdown draft or a model.md), or a model.md pasted below: the plain-text event model notation (${FORMAT_PAGE}), with ## chapters, 🟦 🟧 🟩 lines and Given / When / Then tests.`,
  placeholder: '# My model\n\n## Chores\n\n```\nAddChore\n 🟦 AddChore(chore, stars)\n 🟧 ChoreAdded(chore, stars)\n When: AddChore(chore:dishes, stars:2)\n Then: ChoreAdded(chore:dishes, stars:2)\n```'
});

// The format ☰ → Export… offers: model.md (v1.1), with the plain v1 choice under it
export const exportFormat = () => ({
  key: 'modelmd',
  label: 'model.md',
  desc: `The plain-text event model (${FORMAT_PAGE}), with field types, screens, must-haves and ✓: to keep next to your code`,
  option: { key: 'plain', label: 'Plain v1', hint: 'without the optional marks: any reader of the first version reads it' }
});

// What ☰ → Export… → model.md saves: { name (the file's), text }, or null when the book has no slices
export function exportDownload(notation = 'v1.1') {
  const state = projectState();
  if (!state.sliceOrder.length) return null;
  const slug = String(state.modelName || '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '').slice(0, 60);
  return { name: `${slug || 'model'}.model.md`, text: exportModelMd({ notation }) };
}
