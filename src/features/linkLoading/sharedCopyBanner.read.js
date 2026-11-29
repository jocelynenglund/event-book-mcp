// ===========================================
// OPENING A LINK - Shared Copy Banner: what the slim bar at the top says while you look at a shared book you have
// not added to your bookshelves: that it is a shared copy (read only), its name, and the two ways out.
// ===========================================

// name: the shared book's name (may be empty). -> { title, name, add, close }
export function sharedCopyBanner({ name = '', publicBook = false, stamp = null } = {}) {   // feature: public-library: publicBook, stamp (who donated it)
  return { stamp: publicBook ? stamp : null, title: publicBook ? 'Viewing a public book' : 'Viewing a shared copy', name: String(name || '').trim(), add: publicBook ? 'Take a copy' : 'Add to my bookshelves', close: publicBook ? 'Close the public book' : 'Close the shared copy' };   // feature: public-library
}
