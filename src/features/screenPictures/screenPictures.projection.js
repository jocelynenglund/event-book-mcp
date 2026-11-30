// SCREEN PICTURES - What the book's events say about its pictures (called by core/projections.js once per event, after its own handling)
// state.screenshots: { <screen id>: { dataUrl, width, height, bytes, at } }, kept apart from the stickies so nothing that copies a sticky
// (an export, a summary, a snapshot) takes a picture with it by accident. The newest attach wins; a deleted screen's picture goes with it.
import { ScreenPictureEvents as E } from './screenPictures.events.js';

export function projectScreenPictures(state, event) {
  const d = event.data || {};
  if (event.type === 'ModelSnapshot') { if (d.state?.screenshots) state.screenshots = JSON.parse(JSON.stringify(d.state.screenshots)); else delete state.screenshots; return; }   // the snapshot's own pictures (a book with none has none)
  if (event.type === E.ScreenshotAttached) {
    if (!d.elementId || typeof d.dataUrl !== 'string') return;
    (state.screenshots || (state.screenshots = {}))[d.elementId] = { dataUrl: d.dataUrl, width: Number(d.width) || 0, height: Number(d.height) || 0, bytes: Number(d.bytes) || 0, at: d.at || null };
  } else if (event.type === E.ScreenshotRemoved || event.type === 'ElementDeleted') {
    if (state.screenshots) delete state.screenshots[d.elementId];
  }
}
