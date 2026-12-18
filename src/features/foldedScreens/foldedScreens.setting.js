// FOLDED SCREENS - ☰ → Settings… → "Screens on the Board": Folded (the default) or In full, kept on this device.

import { foldedScreensSetting } from './foldedScreensSetting.read.js';
import { foldedScreensSettingPart } from './foldedScreens.parts.js';
import { screensUnfolded, setScreensUnfolded } from './foldedScreens.state.js';

export const foldedScreensSettingHtml = () => foldedScreensSettingPart(foldedScreensSetting({ unfolded: screensUnfolded() }));

export function initFoldedScreensSetting({ openSheet, settingsHtml, render }) {
  document.addEventListener('click', e => {
    const t = e.target.closest?.('[data-fsc-setting]');
    if (!t) return;
    setScreensUnfolded(t.dataset.fscSetting === '1');
    openSheet(settingsHtml());
    render();
  });
}
