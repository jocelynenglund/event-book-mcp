// The events of the Screen Pictures feature (this folder is the feature: see README.md)
export const ScreenPictureEvents = {
  ScreenshotAttached: 'ScreenshotAttached', // a screen sticky's one picture, a small WebP or JPEG as a data URL (a second one replaces the first) { elementId, dataUrl, width, height, bytes, at }
  ScreenshotRemoved: 'ScreenshotRemoved'    // the screen carries no picture { elementId }
};
