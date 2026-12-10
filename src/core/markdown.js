// A small, safe Markdown subset for a book's goal (its preface): pure text in, HTML out.
// Paragraphs on blank lines (a single newline is a line break), "- " / "* " bullets, "1. " numbers, # / ## / ### as small
// headings, **bold**, *italic*, `code`, [text](https://...) and bare https URLs. Everything is escaped first, so no raw
// HTML ever gets through; only http, https and mailto addresses become links, anything else stays text.

const esc = s => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const SAFE_URL = /^(?:https?:\/\/|mailto:)[^\s]+$/i;
const link = (href, label) => `<a href="${href}" target="_blank" rel="noopener noreferrer">${label}</a>`;

// One line of text (already free of newlines) as HTML
export function renderInline(text) {
  const stash = [];
  const keep = html => `\u0000${stash.push(html) - 1}\u0000`;
  let s = esc(String(text ?? '').replace(/\u0000/g, ''));
  s = s.replace(/`([^`]+)`/g, (_, code) => keep(`<code>${code}</code>`));
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, label, href) => SAFE_URL.test(href) ? keep(link(href, label)) : m);
  s = s.replace(/https?:\/\/[^\s\u0000]+/gi, m => {
    const tail = (m.match(/(?:[.,;:!?)]|&quot;|&#39;|&gt;)+$/) || [''])[0];
    const url = m.slice(0, m.length - tail.length);
    return /^https?:\/\/[^\s]+$/i.test(url) ? keep(link(url, url)) + tail : m;
  });
  s = s.replace(/\*\*(?=\S)(.+?)(?<=\S)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/\*(?=\S)([^*]+?)(?<=\S)\*/g, '<em>$1</em>');
  // Restore until nothing is left (a link's label may itself hold a code span)
  for (let i = 0; i < 3 && s.includes('\u0000'); i++) s = s.replace(/\u0000(\d+)\u0000/g, (_, n) => stash[n]);
  return s;
}

const BULLET = /^\s*[-*]\s+(.*)$/;
const NUMBER = /^\s*\d+[.)]\s+(.*)$/;
const HEADING = /^\s{0,3}(#{1,3})\s+(.*?)\s*#*\s*$/;
const lines = items => items.map(renderInline).join('<br>');

export function renderMarkdown(text) {
  const out = [];
  let para = null, list = null;
  const flush = () => {
    if (para) out.push(`<p>${lines(para)}</p>`);
    if (list) out.push(`<${list.tag}>${list.items.map(i => `<li>${lines(i)}</li>`).join('')}</${list.tag}>`);
    para = list = null;
  };
  for (const raw of String(text ?? '').replace(/\r\n?/g, '\n').split('\n')) {
    const line = raw.replace(/\s+$/, '');
    let m;
    if (!line.trim()) flush();
    else if ((m = line.match(HEADING))) { flush(); out.push(`<h4 class="md-h md-h${m[1].length}">${renderInline(m[2])}</h4>`); }
    else if ((m = line.match(BULLET) || line.match(NUMBER))) {
      const tag = BULLET.test(line) ? 'ul' : 'ol';
      if (!list || list.tag !== tag) { flush(); list = { tag, items: [] }; }
      list.items.push([m[1]]);
    }
    else if (list && /^\s+\S/.test(line)) list.items[list.items.length - 1].push(line.trim());   // an indented line goes on with its item
    else { if (list) flush(); (para ||= []).push(line.trim()); }
  }
  flush();
  return out.join('');
}
