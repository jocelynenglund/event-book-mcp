// ===========================================
// OPEN QUESTIONS - the per-book switch for information completeness (a planning guide, so it can be put away while a
// first discussion happens). Kept per device per book in localStorage: 'on' or 'off'. A book with no choice yet is ON
// (an existing book keeps what people rely on); a brand-new book, a copy of a public book and a book added from a share
// link start OFF (markNewBook), and a share link or public book being looked at before it is added is OFF too.
// Off hides the open-question chips, the ⚠ on fields and the counts in the app (information completeness reads as
// "nothing open"); the agent tools never read this: they run without a browser and always see the questions.
// ===========================================

import { getCurrentModelId, isPreviewing } from '../../core/eventStore.js';

const key = id => `eventbook:open-questions:${id}`;
const read = id => { try { return globalThis.localStorage?.getItem(key(id)) ?? null; } catch (e) { return null; } };
const write = (id, v) => { try { globalThis.localStorage?.setItem(key(id), v); } catch (e) { /* this time only */ } };
const currentId = () => { try { return getCurrentModelId(); } catch (e) { return null; } };

// Are the open questions shown for the open book?
export function openQuestionsOn() {
  let previewing = false;
  try { previewing = isPreviewing(); } catch (e) { /* not in a browser */ }
  if (previewing) return false;
  const id = currentId();
  return !id || read(id) !== 'off';
}

// The switch tapped: on to off and back. Returns the new setting.
export function toggleOpenQuestions() {
  const id = currentId();
  const next = !openQuestionsOn();
  if (id) write(id, next ? 'on' : 'off');
  return next;
}

// Put the questions on (or away) for one book: where a link lands on its open questions
export function setOpenQuestions(id, on) { if (id) write(id, on ? 'on' : 'off'); }

// A book that starts with the questions put away (unless somebody already chose)
export function markNewBook(id) {
  if (id && read(id) === null) write(id, 'off');
}
