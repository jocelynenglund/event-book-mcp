// ===========================================
// SCREEN PICTURES - Commands
// SC: Attach Screenshot — a screen sticky keeps one small picture (ScreenshotAttached). Another attach replaces it: the newest wins.
// SC: Remove Screenshot — the screen carries no picture any more (ScreenshotRemoved).
// Each returns null when it recorded what it should, else why it was refused (the rules are pure: screenPictures.rules.js).
// ===========================================

import { appendEvent, EventTypes, canEditCurrent } from '../../core/eventStore.js';
import { projectState } from '../../core/projections.js';
import { decideAttach, decideRemove } from './screenPictures.rules.js';

const READ_ONLY = 'Read only: check the book out to change a picture';

// picture: { dataUrl, width, height } as the browser (or the agent tool) made it small
export function attachScreenshot(elementId, picture) {
  if (!canEditCurrent()) return READ_ONLY;
  const { event, refused } = decideAttach(projectState(), { elementId, ...picture });
  if (refused) return refused;
  return appendEvent(EventTypes.ScreenshotAttached, event) ? null : READ_ONLY;
}

export function removeScreenshot(elementId) {
  if (!canEditCurrent()) return READ_ONLY;
  const { event, refused } = decideRemove(projectState(), { elementId });
  if (refused) return refused;
  return appendEvent(EventTypes.ScreenshotRemoved, event) ? null : READ_ONLY;
}
