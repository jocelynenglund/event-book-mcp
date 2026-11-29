// ===========================================
// EXPORT SHEET - Export Sheet (view): what ☰ → Export… says and which format is chosen
// The formats it is handed are the ones this build has (JSON and Text always; others come from features). It never reads the book.
// ===========================================

export const JSON_FORMAT = { key: 'json', label: 'JSON', desc: 'The model, clean: for reading, diffing or another tool' };
export const TEXT_FORMAT = { key: 'text', label: 'Text', desc: 'Event-model notation (S,C: / E: / R: / test), one line a sticky: to read, diff or paste' };

// formats: [{ key, label, desc, option?: { key, label, hint } }] in the order shown; last: the key chosen last on this device;
// plain: whether the chosen format's option is ticked; literature: the open book is a post; withoutHistory: the .eventbook's tick.
// -> { post, model: { title, formats: [{ key, label, on }], desc, option, button }, backup, tools }
export function exportSheet({ formats = [JSON_FORMAT, TEXT_FORMAT], last = null, plain = false, literature = false, withoutHistory = false } = {}) {
  const chosen = formats.find(f => f.key === last) || formats[0];
  return {
    post: literature ? { title: 'Export the post', label: 'Markdown', desc: 'The post in reading order, paragraphs joined from their sentences, Parked left out' } : null,
    model: {
      title: 'Export the model',
      formats: formats.map(f => ({ key: f.key, label: f.label, on: f.key === chosen.key })),
      desc: chosen.desc,
      option: chosen.option ? { key: chosen.option.key, label: chosen.option.label, hint: chosen.option.hint, on: !!plain } : null,
      button: 'Export'
    },
    backup: { title: 'Move or back up', label: 'Save as .eventbook', desc: 'The whole book, to move it to another device or keep a backup',
      option: { key: 'nohistory', label: 'Without history', hint: '— the book as it is now, with everything; just not every past change', on: !!withoutHistory } },
    tools: { title: 'For other tools', items: [{ key: 'eventmodelers', label: 'eventmodelers.ai', desc: 'A board file (…-emstudio.json) to import at app.eventmodelers.ai' }] }
  };
}
