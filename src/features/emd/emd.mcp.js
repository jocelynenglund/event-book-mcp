// What the agent tools (tools/eventpad-mcp) do with EMD files: import_file reads an .emd.md, export_file {format: "emd"} writes one,
// over the same parse / render the app uses.
import fs from 'node:fs';
import path from 'node:path';
import { importEmd, looksLikeEmd } from './emd.command.js';
import { emdImportSummary } from './emdImportSummary.read.js';
import { emdOfTheBook } from './emdOfTheBook.read.js';
import { getCurrentModelId } from '../../core/eventStore.js';

export { looksLikeEmd };

const count = (n, one, many) => `${n} ${n === 1 ? one : many}`;
const isEmdText = (text, file) => /\.emd\.md$/i.test(file || '') || looksLikeEmd(text);
export { isEmdText as looksLikeEmdFile };

// import_file on an EMD file: a new book, opened; the reply says what came in and what was not read
export function importEmdFile({ text, fileName }) {
  const r = importEmd({ text, fileName });
  if (r.refused) throw new Error(r.refused);
  const v = emdImportSummary(r);
  const lines = [`Imported an EMD file as a new model: ${v.name} (id=${getCurrentModelId()}), ${v.chapters} · ${v.slices}.`,
    ...(v.sliceNames.length ? [`Slices: ${v.sliceNames.join('; ')}`] : []),
    v.lines.length ? `Lines not read (${v.lines.length}):\n${v.lines.slice(0, 25).map(k => `  ${k.where}${k.why ? `: ${k.why}` : ''}`).join('\n')}${v.lines.length > 25 ? `\n  … ${v.lines.length - 25} more` : ''}` : 'Every line was read.',
    'keep_model puts it in the library; outline shows it.'];
  return lines.join('\n');
}

// export_file {format: "emd"}: writes <Book name>.emd.md (under ~/exports by default); the reply names what EMD could not hold
export function exportEmdFile({ file, home }) {
  const f = emdOfTheBook();
  if (!f) throw new Error('Nothing to export yet: the book has no slices');
  const out = path.resolve(file || path.join(home, 'exports', f.fileName.replace(/\s+/g, '_')));
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, f.text);
  return `${out} (EMD${f.leftOut === 'none' ? '' : `; not in EMD: ${f.leftOut}`})`;
}

// What import_file and export_file say about EMD (added to their descriptions and to export_file's formats)
export function describe(tools) {
  const imp = tools.find(t => t.name === 'import_file'), exp = tools.find(t => t.name === 'export_file');
  if (imp) imp.description = imp.description.replace(/ Only files under/, ' An EMD file (.emd.md, an Event Model Diagram: "# EMD:" title, a Diagram table of SLC columns) becomes a book too: WFL → chapter, SLC → slice, SVC → chapter context, Properties → fields; lines it cannot read are listed. Only files under');
  if (exp) {
    exp.description += ' format "emd": an Event Model Diagram, "<Book name>.emd.md" (chapters as WFLs, slices as SLC columns, fields as Properties; what EMD cannot hold is named on a closing comment line); import_file reads it back.';
    const f = exp.inputSchema.properties.format;
    if (f?.enum && !f.enum.includes('emd')) f.enum.push('emd');
  }
}
