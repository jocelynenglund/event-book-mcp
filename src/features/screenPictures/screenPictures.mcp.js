// What the agent tools (tools/eventpad-mcp) say about Screen Pictures: attach_screenshot and remove_screenshot.
// A screen is found as set_fields finds a sticky (by name; slice narrows it down; kind picks among stickies that share the name).
// No image library is used: a picture is taken as it is, so it must be 480 px wide at most and 120 KB at most (the refusal says how to make one).
import fs from 'node:fs';
import { attachScreenshot, removeScreenshot } from './screenPictures.command.js';
import { pictureOfBytes, pictureOfDataUrl } from './screenPictures.file.js';

export const screenPictureTools = ({ state, findSlice, pickByKind, S, KIND, titleOf }) => {
  const find = ({ screen, slice, kind }) => {
    const st = state();
    const pool = (slice ? findSlice(slice).elements.map(id => st.elements[id]) : Object.values(st.elements)).filter(e => e && ['screen', 'command', 'event', 'readModel', 'processor'].includes(e.type));
    return pickByKind(pool, screen, kind || 'screen', `No screen "${screen}"${slice ? ` on ${titleOf(findSlice(slice), st)}` : ''}`, 'give slice to say which');
  };
  return [
    { name: 'attach_screenshot', edits: true,
      short: 'Give a screen sticky its one small picture (file path or base64 dataUrl; PNG, JPEG or WebP, at most 480x1600 px and 120 KB: the refusal says how to shrink one). Replaces an earlier one.',   // what tools/list shows; the description is the full notes (introduce {topic})
      shortParams: { kind: 'Picks among same-named stickies' },
      description: 'Give a screen sticky its one small picture (a screenshot or a photo of a sketch), from a `file` path or a base64 `dataUrl` (PNG, JPEG or WebP). A second one replaces the first. The picture is taken as it is: no image library is used here, so it must already be at most 480 px wide, 1600 px tall and 120 KB (the refusal says how to make one, for example cwebp -resize 480 0 -q 60 in.png -o out.webp). A book keeps up to 60 pictures and 2 MB of them. The screen is found by name (slice narrows it down; kind picks among stickies that share the name, as in set_fields). Pictures show on the board, the outline and the slice page; the clean JSON and the plain-text model file leave them out, .eventbook and share links keep them, and the public library never gets them. One undo step.',
      inputSchema: { type: 'object', properties: { screen: S, slice: S, kind: KIND, file: S, dataUrl: S }, required: ['screen'] },
      run: ({ screen, slice, kind, file, dataUrl }) => {
        if (!file === !dataUrl) throw new Error('Give either file (a path to a PNG, JPEG or WebP) or dataUrl, not both and not neither');
        const el = find({ screen, slice, kind });
        let picture;
        if (file) {
          let bytes;
          try { bytes = new Uint8Array(fs.readFileSync(file)); } catch (e) { throw new Error(`Could not read ${file}: ${e.code || e.message}`); }
          picture = pictureOfBytes(bytes);
        } else picture = pictureOfDataUrl(dataUrl);
        if (picture.refused) throw new Error(picture.refused);
        const had = !!state().screenshots?.[el.id];
        const refused = attachScreenshot(el.id, picture);
        if (refused) throw new Error(refused);
        return `${el.name}: picture ${had ? 'replaced' : 'attached'} (${picture.width} × ${picture.height}, ${Math.max(1, Math.round(picture.bytes / 1024))} KB).`;
      } },
    { name: 'remove_screenshot', edits: true,
      short: 'Take the picture off a screen sticky.',   // what tools/list shows; the description is the full notes (introduce {topic})
      shortParams: { kind: 'Picks among same-named stickies' },
      description: 'Take the picture off a screen sticky (found as in attach_screenshot). Refused when the sticky is not a screen or has no picture. One undo step.',
      inputSchema: { type: 'object', properties: { screen: S, slice: S, kind: KIND }, required: ['screen'] },
      run: args => {
        const el = find(args);
        const refused = removeScreenshot(el.id);
        if (refused) throw new Error(refused);
        return `${el.name}: picture removed.`;
      } }
  ];
};
