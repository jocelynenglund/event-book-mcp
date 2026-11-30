// ===========================================
// SCREEN PICTURES - Making a picture small (the browser's part: canvas and Blob; the rules and numbers are in screenPictures.rules.js)
// pictureFromFile(file) → { dataUrl, width, height, bytes } or { refused }: scaled to at most 480 px wide (never up), drawn on white, encoded as WebP
// (JPEG where the browser cannot) with the quality stepped down until it is about 60 KB; a picture still over 120 KB at the lowest quality is
// made narrower; one that will not go under 120 KB is refused with what to do about it.
// ===========================================

import { MAX_BYTES, TARGET_BYTES, QUALITY_STEPS, WIDTH_STEPS, fitSize, bytesOfDataUrl } from './screenPictures.rules.js';

async function decode(file) {
  if (typeof createImageBitmap === 'function') {
    try { const b = await createImageBitmap(file); return { source: b, width: b.width, height: b.height, close: () => b.close?.() }; } catch (e) { /* the image tag may still read it */ }
  }
  const url = URL.createObjectURL(file);
  try {
    const image = await new Promise((resolve, reject) => { const i = new Image(); i.onload = () => resolve(i); i.onerror = () => reject(new Error('unreadable')); i.src = url; });
    return { source: image, width: image.naturalWidth, height: image.naturalHeight, close: () => {} };
  } finally { URL.revokeObjectURL(url); }
}

const toBlob = (canvas, type, quality) => new Promise(resolve => canvas.toBlob(resolve, type, quality));
const toDataUrl = blob => new Promise((resolve, reject) => { const r = new FileReader(); r.onload = () => resolve(r.result); r.onerror = () => reject(r.error); r.readAsDataURL(blob); });

// One width: the encodings from best to lowest quality until one is small enough; the smallest seen comes back too
async function encodeAt(decoded, maxWidth) {
  const { width, height } = fitSize(decoded.width, decoded.height, maxWidth);
  const canvas = document.createElement('canvas');
  canvas.width = width; canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, width, height);
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(decoded.source, 0, 0, width, height);
  let type = 'image/webp', best = null;
  for (const q of QUALITY_STEPS) {
    let blob = await toBlob(canvas, type, q);
    if (blob && blob.type !== type) { type = 'image/jpeg'; blob = await toBlob(canvas, type, q); }   // no WebP here: JPEG
    if (!blob) continue;
    if (!best || blob.size < best.blob.size) best = { blob, width, height };
    if (blob.size <= TARGET_BYTES) break;
  }
  return best;
}

export async function pictureFromFile(file) {
  if (!file || !/^image\//.test(file.type || '')) return { refused: 'That is not a picture' };
  let decoded;
  try { decoded = await decode(file); } catch (e) { return { refused: 'That picture could not be read' }; }
  try {
    if (!decoded.width || !decoded.height) return { refused: 'That picture could not be read' };
    let best = null;
    for (const w of WIDTH_STEPS) {
      best = await encodeAt(decoded, w);
      if (best && best.blob.size <= MAX_BYTES) break;
    }
    if (!best || best.blob.size > MAX_BYTES) return { refused: 'That picture will not go small enough: try a plainer one, or crop it first' };
    const dataUrl = await toDataUrl(best.blob);
    return { dataUrl, width: best.width, height: best.height, bytes: bytesOfDataUrl(dataUrl) };
  } finally { decoded.close(); }
}
