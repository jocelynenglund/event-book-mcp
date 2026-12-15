// ===========================================
// BOOK ID - Delete Book Prompt (view): the words of the question asked before a book is removed from this device. It names the book
// and shows its id. name: the book's name (may be empty), id: its id. -> { text } (feature: book-id, see README.md)
// ===========================================

export function deleteBookPrompt(name, id) {
  const title = String(name || '').trim() || 'this model';
  return { text: `Delete "${title}" from this device?\n\nBook id: ${id || 'unknown'}` };
}
