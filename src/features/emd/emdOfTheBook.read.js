// ===========================================
// EMD - EMD Of The Book (SV): the open book as the file ☰ → Export → EMD downloads
//   emdOfTheBook(state?) → { fileName: 'Order Flow.emd.md', text, leftOut: 'none' | 'what EMD has no place for', hint }, or null when the book has no slices
// ===========================================

import { exportEmd } from './emd.command.js';

export const exportFormat = () => ({
  key: 'emd',
  label: 'EMD (.emd.md)',
  desc: 'An Event Model Diagram, to read in an EMD viewer (eventmodeling.ai/emd): chapters as workflows, slices as columns; what EMD cannot hold is named on a last line'
});

export function emdOfTheBook() {
  const file = exportEmd();
  return file ? { fileName: file.fileName, text: file.text, leftOut: file.leftOut.length ? file.leftOut.join('; ') : 'none' } : null;
}
