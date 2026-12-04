// ===========================================
// SHARE IMAGE - Share Theme Switch: the Light / Dark switch beside a picture's preview, which of the two is on.
// A picture follows the page's look when the sheet opens; the switch changes this share only and is not remembered.
// ===========================================

// theme: 'light' | 'dark' (the picture's now). -> { options: [{ value, label, selected }] }
export function shareThemeSwitch({ theme = 'light' } = {}) {
  return { options: [['light', 'Light'], ['dark', 'Dark']].map(([value, label]) => ({ value, label, selected: theme === value })) };
}
