// ===========================================
// EMD - Import EMD File (SC) and Export EMD (SC)
// Import: the text is read (emd.parse.rules.js), turned into the clean model JSON (emd.model.rules.js) and built into a NEW book by the
// model JSON import (one book, saved once, Refined never set). A file with no Diagram table is refused and nothing is made. What it could
// not read is listed with its slice, never dropped. Export: the open book as EMD text (emd.render.rules.js).
// ===========================================

import * as pr from '../../core/projections.js';
import { importModelJson, NO_SLICES as NO_JSON_SLICES } from '../modelJson/modelJson.command.js'; // feature: model-json
import { render as modelJsonOf } from '../modelJson/modelJson.render.rules.js'; // feature: model-json
import { parse, looksLikeEmd } from './emd.parse.rules.js';
import { toModel } from './emd.model.rules.js';
import { render } from './emd.render.rules.js';

export { looksLikeEmd };
export const NOT_EMD = "Not an EMD file: it needs a '# EMD:' title and a Diagram table";
export const NO_SLICES = 'No slices found: an EMD file has a Diagram table whose SLC columns have a COM, an RMO or a PRO';

const nameOfFile = f => String(f || '').replace(/^.*[\\/]/, '').replace(/\.emd\.md$|\.md$|\.markdown$|\.txt$/i, '').replace(/[-_]+/g, ' ').trim();

// → { refused, skippedLines? } (nothing created), or { id, name, counts, skippedLines, refined: 0, chapters: [names], slices: [{ name, kind }] }
export function importEmd({ text, fileName } = {}) {
  const parsed = parse(text);
  if (!parsed.isEmd) return { refused: NOT_EMD };
  const { model, skipped } = toModel(parsed);
  const json = { ...model, name: model.name || nameOfFile(fileName) || 'EMD model' };
  const r = importModelJson({ json, fileName: nameOfFile(fileName) });
  if (r.refused) return { refused: r.refused === NO_JSON_SLICES ? NO_SLICES : r.refused, skippedLines: [...skipped, ...(r.skippedLines || [])] };
  return {
    ...r, skippedLines: [...skipped, ...r.skippedLines],
    chapters: json.chapters.map(ch => ch.name),
    slices: json.chapters.flatMap(ch => ch.slices.map(s => ({ name: s.name, kind: s.kind })))
  };
}

// The open book as EMD: { fileName, text, leftOut }, or null when it has no slices
export function exportEmd() {
  const model = modelJsonOf(pr.projectState());
  return model.chapters.length ? render(model) : null;
}
