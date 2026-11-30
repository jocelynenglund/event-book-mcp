// ===========================================
// SCREEN PICTURES - The rules (pure): how big a picture may be, what attaching or removing one needs, and the shapes the browser makes.
// One optional picture per screen sticky: a screenshot, a photo of a sketch. It is made small in the browser (480 px wide, WebP, about 60 KB)
// so a book stays light: at most 120 KB each, 60 to a book, 2 MB in all (the server keeps 5 MB of events per book).
// Attach Screenshot: Given a screen → Then ScreenshotAttached; a second attach replaces it (the newest wins).
// Refused: not a screen, not a picture, too big, too many in the book, too much in the book.
// Remove Screenshot: refused for a sticky that is not a screen and for a screen with no picture.
// ===========================================

export const MAX_WIDTH = 480;           // px: the widest a stored picture is
export const MAX_HEIGHT = 1600;         // px: a tall phone screenshot at 480 wide is about 1040
export const TARGET_BYTES = 60 * 1024;  // what the browser steps the quality down to
export const MAX_BYTES = 120 * 1024;    // the most one picture may be
export const MAX_PICTURES = 60;         // per book
export const MAX_TOTAL_BYTES = 2 * 1024 * 1024; // all pictures of a book together (bytes of the pictures themselves)

const DATA_URL = /^data:image\/(webp|jpeg|png);base64,([A-Za-z0-9+/]+={0,2})$/;

// The bytes a base64 data URL holds (the picture itself); 0 for anything else
export function bytesOfDataUrl(dataUrl) {
  const m = DATA_URL.exec(String(dataUrl ?? ''));
  if (!m) return 0;
  const b64 = m[2], pad = b64.endsWith('==') ? 2 : b64.endsWith('=') ? 1 : 0;
  return Math.floor(b64.length / 4) * 3 - pad;
}

const kb = n => `${Math.ceil(n / 1024)} KB`;

// How wide and tall a picture is stored: scaled down to `max` wide keeping its shape, never up
export function fitSize(width, height, max = MAX_WIDTH) {
  const w = Math.max(1, Math.round(Number(width) || 1)), h = Math.max(1, Math.round(Number(height) || 1));
  if (w <= max) return { width: w, height: h };
  return { width: max, height: Math.max(1, Math.round(h * max / w)) };
}

// The qualities the browser tries, best first, until the picture is small enough
export const QUALITY_STEPS = [0.82, 0.7, 0.58, 0.46, 0.34, 0.24];
// The widths it tries (the last resort when the lowest quality is still too big)
export const WIDTH_STEPS = [MAX_WIDTH, 400, 320, 240];

// The pictures of a book whose screen is still there. -> [{ elementId, bytes }]
export function picturesOf(state) {
  return Object.entries(state.screenshots || {})
    .filter(([id]) => state.elements?.[id]?.type === 'screen')
    .map(([elementId, p]) => ({ elementId, bytes: Number(p.bytes) || 0 }));
}
export const pictureCount = state => picturesOf(state).length;

// What a book holds and may hold: { count, bytes, maxCount, maxBytes }
export function room(state) {
  const all = picturesOf(state);
  return { count: all.length, bytes: all.reduce((n, p) => n + p.bytes, 0), maxCount: MAX_PICTURES, maxBytes: MAX_TOTAL_BYTES };
}

// Attach Screenshot (pure): the book's state and { elementId, dataUrl, width, height, at } → { event } or { refused }
export function decideAttach(state, { elementId, dataUrl, width, height, at } = {}) {
  const el = state.elements?.[elementId];
  if (!el) return { refused: 'That screen is gone' };
  if (el.type !== 'screen') return { refused: 'Only a screen can carry a picture' };
  const bytes = bytesOfDataUrl(dataUrl);
  if (!bytes) return { refused: 'That is not a picture the book can keep (a WebP, JPEG or PNG)' };
  if (bytes > MAX_BYTES) return { refused: `That picture is ${kb(bytes)}: the most a screen keeps is ${kb(MAX_BYTES)}` };
  const w = Math.round(Number(width)), h = Math.round(Number(height));
  if (!(w > 0 && h > 0) || w > MAX_WIDTH || h > MAX_HEIGHT) return { refused: `A picture is at most ${MAX_WIDTH} px wide and ${MAX_HEIGHT} px tall` };
  const others = picturesOf(state).filter(p => p.elementId !== elementId);
  if (others.length >= MAX_PICTURES) return { refused: `A book keeps up to ${MAX_PICTURES} pictures: remove one first` };
  if (others.reduce((n, p) => n + p.bytes, 0) + bytes > MAX_TOTAL_BYTES) return { refused: `The book's pictures would be over ${kb(MAX_TOTAL_BYTES)} in all: remove one first` };
  return { event: { elementId, dataUrl, width: w, height: h, bytes, at: at || new Date().toISOString() } };
}

// Remove Screenshot (pure): -> { event } or { refused }
export function decideRemove(state, { elementId } = {}) {
  const el = state.elements?.[elementId];
  if (!el) return { refused: 'That screen is gone' };
  if (el.type !== 'screen') return { refused: 'Only a screen can carry a picture' };
  if (!state.screenshots?.[elementId]) return { refused: 'That screen has no picture' };
  return { event: { elementId } };
}

// The pictures of the screens a copy of the book still has (a share link of some slices): { id: picture } for those ids only
export const picturesKept = (screenshots, elements) => Object.fromEntries(Object.entries(screenshots || {}).filter(([id]) => elements?.[id]?.type === 'screen'));
