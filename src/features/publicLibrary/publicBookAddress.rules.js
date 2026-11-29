// ===========================================
// PUBLIC LIBRARY - a public book's one address: ?pub=<publicId>. It never changes (publishing again changes the snapshot's
// share id, not the public id), so a saved or shared link always opens the newest version. (feature: public-library)
// ===========================================

// base: the app's address without a query (origin + path). -> the link
export const publicBookAddress = (base, publicId) => `${base}?pub=${encodeURIComponent(publicId)}`;
