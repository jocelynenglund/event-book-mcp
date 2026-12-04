// ===========================================
// SHARE IMAGE - the look a picture starts with: the page's own (feature: appearance, see src/features/appearance/README.md)
// lookNow(): 'light' or 'dark' as the page is now (System resolved). lookFor(theme): the palette for that theme with this device's sticky style and accent.
// Without the appearance feature: replace this file with  export const lookNow = () => 'light'; export const lookFor = theme => theme;
// (render.js reads 'light' / 'dark' itself).
// ===========================================

import { getTheme, isDark, getNotes, getAccent } from '../appearance/appearance.state.js'; // feature: appearance
import { picturePalette } from '../appearance/picturePalette.js'; // feature: appearance

export const lookNow = () => (isDark(getTheme()) ? 'dark' : 'light'); // feature: appearance
export const lookFor = theme => picturePalette({ theme, notes: getNotes(), accent: getAccent() }); // feature: appearance
