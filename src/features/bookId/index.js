// ===========================================
// BOOK ID - what the rest of the app uses: the id line for a book's details sheet, the words asked before a book is deleted, and the Copy
// button's tap. (feature: book-id, see README.md)
// ===========================================

import { showToast } from '../../ui/toast.js';
import { bookIdLine } from './bookId.read.js';
import { deleteBookPrompt } from './deleteBookPrompt.read.js';
import { bookIdPart } from './bookId.parts.js';
import { ensureBookIdStyles } from './styles.js';

export function bookIdHtml(id) { ensureBookIdStyles(); return bookIdPart(bookIdLine(id)); }
export const deleteQuestion = (name, id) => deleteBookPrompt(name, id).text;

// Clipboard API where the page is allowed, else the old select-and-copy (a phone on plain http, an older browser)
async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch (e) { /* fall through */ }
  try {
    const ta = document.createElement('textarea');
    ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
    document.body.appendChild(ta); ta.select(); ta.setSelectionRange(0, text.length);
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  } catch (e) { return false; }
}

if (typeof document !== 'undefined') {
  document.addEventListener('click', async e => {
    const b = e.target.closest?.('[data-bookid-action="copy"]');
    if (!b) return;
    e.stopPropagation();
    const ok = await copyText(b.dataset.bookid);
    if (ok) { b.textContent = 'Copied'; setTimeout(() => { if (b.isConnected) b.textContent = 'Copy'; }, 1500); }
    showToast(ok ? 'Copied the book id' : 'Couldn’t copy: select the id and copy it');
  }, true);
}
