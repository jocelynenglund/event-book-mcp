// ===========================================
// APPEARANCE - what this device remembers, and putting it on the page (feature: appearance, see README.md)
// Theme: system (default) | light | dark. Accent: one of the palette's ids (Ink, id 'neutral', by default). Both kept per device in localStorage.
// index.html's head script does the same before the first paint (so there is no flash): keep the keys and the attributes in step with it.
// ===========================================

import { THEMES, ACCENTS, BAR, DEFAULT_ACCENT } from './appearance.palette.js';
import { NOTES_VARIANT, NOTES_OPTIONS } from './appearance.notes.js';

export const THEME_KEY = 'eventbook:appearance';
export const ACCENT_KEY = 'eventbook:accent';
export const NOTES_KEY = 'eventbook:notes';

const read = key => { try { return globalThis.localStorage?.getItem(key) || null; } catch (e) { return null; } };
const write = (key, value) => { try { globalThis.localStorage?.setItem(key, value); } catch (e) { /* this visit only */ } };

export function getTheme() { const t = read(THEME_KEY); return THEMES.some(x => x.id === t) ? t : 'system'; }
export function getAccent() { const a = read(ACCENT_KEY); return ACCENTS.some(x => x.id === a) ? a : DEFAULT_ACCENT; }   // a stored orange or ochre (retired) reads as the default; storage is left alone
export function getNotes() { const n = read(NOTES_KEY); return NOTES_OPTIONS.some(x => x.id === n) ? n : NOTES_VARIANT; }
export function setNotes(id) { if (NOTES_OPTIONS.some(x => x.id === id)) write(NOTES_KEY, id); }
export function setTheme(id) { if (THEMES.some(x => x.id === id)) write(THEME_KEY, id); }
export function setAccent(id) { if (ACCENTS.some(x => x.id === id)) write(ACCENT_KEY, id); }

// Is the page dark now: chosen, or (system) as the device prefers
export function isDark(theme = getTheme()) {
  if (theme === 'dark') return true;
  if (theme === 'light') return false;
  try { return !!globalThis.matchMedia?.('(prefers-color-scheme: dark)').matches; } catch (e) { return false; }
}

// <html data-theme> (absent while "system"), <html data-accent>, and the browser bar's colour
export function applyAppearance(doc = globalThis.document) {
  if (!doc?.documentElement) return;
  const theme = getTheme(), root = doc.documentElement;
  if (theme === 'system') root.removeAttribute('data-theme'); else root.setAttribute('data-theme', theme);
  root.setAttribute('data-accent', getAccent());
  root.setAttribute('data-notes', getNotes());   // the sticky colours on a dark page (appearance.notes.js)
  const bar = isDark(theme) ? BAR.dark : BAR.light;
  doc.querySelectorAll('meta[name="theme-color"]').forEach(m => { m.setAttribute('content', bar); m.removeAttribute('media'); });
}
