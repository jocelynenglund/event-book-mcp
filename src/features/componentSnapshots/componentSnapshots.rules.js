// ===========================================
// COMPONENT SNAPSHOTS - Rules (pure)
// SC: Record Component Snapshot — a build's component test drew a component from its view; the book keeps what it drew,
//     with the screen that reaches it and the edition: ComponentSnapshotRecorded { app, component, view, screen, html, edition, commit }.
//     Refused: "‹x› isn't drawn on any screen" (no screen), "‹x› drew nothing", "‹x› is over 20 KB".
// snapshotsOfBuild: the events of a whole build (one per component per screen), capped at 200 KB in all.
// sanitizeHtml: what may be kept of drawn HTML: markup, classes and inline styles; no scripts, handlers, embeds or links out.
// ===========================================

import { scenariosOf } from '../testImport/spec.js';

export const RECORDED = 'ComponentSnapshotRecorded';
export const MAX_HTML = 20 * 1024;
export const MAX_BUILD = 200 * 1024;

const GONE = /<\s*(script|style|iframe|frame|frameset|object|embed|applet|template|noscript)\b[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi;
const LONE = /<\s*\/?\s*(script|style|iframe|frame|frameset|object|embed|applet|link|meta|base|template|noscript|form)\b[^>]*>/gi;
const HANDLER = /\s+(on[a-z]+|srcdoc|formaction)\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi;
const LINK = /\s+(href|src|action|xlink:href|data)\s*=\s*("\s*(?:javascript|vbscript|data:text)[^"]*"|'\s*(?:javascript|vbscript|data:text)[^']*')/gi;

// Markup only: repeated until nothing more comes out (so "<scr<script>ipt>" doesn't grow back)
export function sanitizeHtml(html) {
  let out = String(html ?? '');
  for (let i = 0; i < 10; i++) {
    const next = out.replace(GONE, '').replace(LONE, '').replace(HANDLER, '').replace(LINK, ' $1="#"')
      .replace(/url\(\s*(['"]?)(?!data:image)[^)]*\)/gi, 'none');
    if (next === out) break;
    out = next;
  }
  return out.replace(/<!--[\s\S]*?-->/g, '').trim();
}

const bytes = s => new TextEncoder().encode(s).length;

// What a component test puts in its export: { html } (sanitised), or { htmlSkipped } when there is none or it is too big
export function snapshotHtml(drawn) {
  if (typeof drawn !== 'string' || !drawn.trim()) return { htmlSkipped: 'drew nothing' };
  const html = sanitizeHtml(drawn);
  if (!html) return { htmlSkipped: 'drew nothing' };
  if (bytes(html) > MAX_HTML) return { htmlSkipped: `over ${MAX_HTML / 1024} KB` };
  return { html };
}

// SC: Record Component Snapshot — input { app, component, view, screen, html, edition, commit } → { event } or { refused }
export function recordComponentSnapshot(history, input = {}) {
  const { app = null, component, view = null, screen, html, edition = null, commit = null } = input;
  const name = component || 'A component';
  if (!screen) return { refused: `${name} isn't drawn on any screen` };
  const clean = sanitizeHtml(html);
  if (!clean) return { refused: `${name} drew nothing` };
  if (bytes(clean) > MAX_HTML) return { refused: `${name} is over ${MAX_HTML / 1024} KB` };
  return { event: { type: RECORDED, data: { app, component, view, screen, html: clean, edition, commit } } };
}

// The snapshot events of a build's export: one per component per screen that reaches it, from the component's first
// test (its happy case), until the build's 200 KB is used. → { events: [{ type, data }], notes: [lines], bytes }
export function snapshotsOfBuild(exp, { app = exp?.app || null, edition = null, commit = null } = {}) {
  const events = [], notes = [], seen = new Set();
  let used = 0, capped = 0;
  for (const s of scenariosOf(exp)) {
    const t = s.then || {};
    if (!t.view || !t.componentAt || !t.component) continue;
    if (t.htmlSkipped) { const k = `skip\0${t.component}`; if (!seen.has(k)) { seen.add(k); notes.push(`${t.component}: no snapshot (${t.htmlSkipped})`); } continue; }
    if (!t.html) continue;
    const screens = [...new Set((t.usedBy || []).map(u => u.screen).filter(Boolean))];
    if (!screens.length) {
      const k = `none\0${t.component}`;
      if (!seen.has(k)) { seen.add(k); notes.push(`${t.component} isn't drawn on any screen`); }
      continue;
    }
    for (const screen of screens) {
      const key = `${screen}\0${t.component}`;
      if (seen.has(key)) continue;
      seen.add(key);
      const made = recordComponentSnapshot([], { app, component: t.component, view: t.view, screen, html: t.html, edition, commit });
      if (made.refused) { notes.push(made.refused); continue; }
      const size = bytes(made.event.data.html);
      if (used + size > MAX_BUILD) { capped++; continue; }
      used += size;
      events.push(made.event);
    }
  }
  if (capped) notes.push(`${capped} component snapshot${capped === 1 ? '' : 's'} left out: the build's ${MAX_BUILD / 1024} KB is used`);
  return { events, notes, bytes: used };
}
