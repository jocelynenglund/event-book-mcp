// ===========================================
// SCREEN PICTURES - A picture from outside the browser (the agent tools: attach_screenshot with a file or a data URL). Pure, on bytes.
// No image library is needed or used: the width and height are read from the file's own header (PNG, JPEG, WebP), and a picture is
// taken as it is, so it has to be small already (480 px wide at most, 120 KB at most). One that is not gets a refusal saying how to make it.
// pictureOfBytes(bytes) → { dataUrl, width, height, bytes } or { refused }
// ===========================================

import { MAX_WIDTH, MAX_HEIGHT, MAX_BYTES } from './screenPictures.rules.js';

const u16 = (b, i) => (b[i] << 8) | b[i + 1];
const le24 = (b, i) => b[i] | (b[i + 1] << 8) | (b[i + 2] << 16);
const be32 = (b, i) => ((b[i] << 24) | (b[i + 1] << 16) | (b[i + 2] << 8) | b[i + 3]) >>> 0;
const le32 = (b, i) => (b[i] | (b[i + 1] << 8) | (b[i + 2] << 16) | (b[i + 3] << 24)) >>> 0;
const ascii = (b, i, n) => String.fromCharCode(...b.slice(i, i + n));

// { mime, width, height } of a PNG, JPEG or WebP, or null
export function imageInfo(b) {
  if (!b || b.length < 24) return null;
  if (b[0] === 0x89 && ascii(b, 1, 3) === 'PNG') return { mime: 'image/png', width: be32(b, 16), height: be32(b, 20) };
  if (b[0] === 0xff && b[1] === 0xd8) {
    let i = 2;
    while (i + 9 < b.length) {
      if (b[i] !== 0xff) { i++; continue; }
      const marker = b[i + 1];
      if (marker === 0xd8 || (marker >= 0xd0 && marker <= 0xd7) || marker === 0x01 || marker === 0xff) { i += marker === 0xff ? 1 : 2; continue; }
      const length = u16(b, i + 2);
      if ((marker >= 0xc0 && marker <= 0xcf) && ![0xc4, 0xc8, 0xcc].includes(marker)) return { mime: 'image/jpeg', height: u16(b, i + 5), width: u16(b, i + 7) };
      i += 2 + length;
    }
    return null;
  }
  if (ascii(b, 0, 4) === 'RIFF' && ascii(b, 8, 4) === 'WEBP') {
    const kind = ascii(b, 12, 4);
    if (kind === 'VP8X') return { mime: 'image/webp', width: le24(b, 24) + 1, height: le24(b, 27) + 1 };
    if (kind === 'VP8L') { const bits = le32(b, 21); return { mime: 'image/webp', width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 }; }
    if (kind === 'VP8 ') return { mime: 'image/webp', width: u16([b[27], b[26]], 0) & 0x3fff, height: u16([b[29], b[28]], 0) & 0x3fff };
  }
  return null;
}

const HOW = 'make it 480 px wide at most and under 120 KB first (for example: cwebp -resize 480 0 -q 60 in.png -o out.webp)';

export function pictureOfBytes(bytes) {
  const info = imageInfo(bytes);
  if (!info) return { refused: 'That is not a PNG, JPEG or WebP picture' };
  if (bytes.length > MAX_BYTES) return { refused: `That picture is ${Math.ceil(bytes.length / 1024)} KB: ${HOW}` };
  if (info.width > MAX_WIDTH || info.height > MAX_HEIGHT) return { refused: `That picture is ${info.width} × ${info.height} px: ${HOW}` };
  return { dataUrl: `data:${info.mime};base64,${Buffer.from(bytes).toString('base64')}`, width: info.width, height: info.height, bytes: bytes.length };
}

// A data URL as the tools are given it
export function pictureOfDataUrl(dataUrl) {
  const m = /^data:image\/(?:webp|jpeg|png);base64,([A-Za-z0-9+/]+={0,2})$/.exec(String(dataUrl ?? '').trim());
  return m ? pictureOfBytes(new Uint8Array(Buffer.from(m[1], 'base64'))) : { refused: 'dataUrl must be a base64 data:image/webp, jpeg or png URL' };
}
