// ===========================================
// OUTLINE - Book name (SV: Outline Book Name)
// The book's title along the bottom. editable: an untitled book then asks for its name.
// ===========================================

export function outlineBookName(state, { editable = false } = {}) {
  return { title: state.modelName || (editable ? 'Name this book' : 'Untitled model') };
}
