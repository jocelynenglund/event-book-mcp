// ===========================================
// BOOK ID - Book Id Line (view): what a book's details sheet says about the book's id, so you can tell which book you are about to delete.
// id: the book's id (m_…). -> { id, label, copyLabel, copyAria } (feature: book-id, see README.md)
// ===========================================

export function bookIdLine(id) {
  if (!id) return null;
  return { id: String(id), label: 'Book id', copyLabel: 'Copy', copyAria: 'Copy the book id' };
}
