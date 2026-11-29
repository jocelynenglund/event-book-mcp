// ===========================================
// SYNC - Missing Books Sheet (SV): the head of the sheet that lists the books in the library that aren't on this device.
// rows: what GET /library answered, minus the books here -> { title, count }
// ===========================================

export const missingBooksSheet = (rows = []) => ({ title: 'In your library, not on this device', count: rows.length });
