// ===========================================
// BORING MODE - Quiet Search (SV): the words of the search field at the top of the quiet home page. Nothing to read: the field only hands
// what is typed to the card catalog (library/catalogView.js), which stays the one search. -> { label, placeholder, hint } (feature: boring-mode, see README.md)
// ===========================================

export function quietSearch() {
  return { label: 'Search books', placeholder: 'Search books — names, tags, chapters', hint: '/' };
}
