# Appearance (☰ → Settings… → Appearance: System / Light / Dark, and Accent)

Dark mode for Event Book, per device (`localStorage`: `eventbook:appearance` = `system` | `light` | `dark`, `eventbook:accent` = one of six). Jocelyn, 2026-12-02:
"i think we need a dark mode, careful with the theme", then "maybe we let people pick an accent color".

**"Evening paper", not grey or black material.** The same warm paper, wood and ink in lamplight: a deep walnut-ink page (`#1c1813`) with the dotted
background kept (faint), surfaces a step lighter and warmer (`#262019`), warm-cream text (`#efe6d6`), warm-grey muted text, low-contrast warm borders.
The stickies keep their hues but are deeper so they glow and don't glare (blue commands, orange events, green views, purple automations; screens a dim
paper), with cream text on them. Bookcases and the house sign are art and stay as drawn (the iron bracket gets a faint light edge so it reads on the dark
page). The deed sheet and the desk covers are dim parchment, not white.

- **System** (default) follows the device (`prefers-color-scheme`, live); **Light** and **Dark** override it. `<html data-theme>` is `light` or `dark`
  (absent for System), `<html data-accent>` is the accent id. A script in `index.html`'s head sets both, `<meta name="theme-color">` and the colour
  scheme before the first paint (no flash); `appearance.state.js` does the same afterwards and must keep the same keys.
- **Accent**: Ink (default, id `neutral`: the plain ink look from before accents), Teal, Ink blue (id `ink`), Forest green, Plum, Oxblood. A stored `orange` or `ochre` (retired) reads as Ink; storage is not rewritten. The What's-new dot keeps its own warm `--spark`. It drives only `--jam` (fills, rings, highlights), `--jam-text`
  (text on paper, 4.5:1) and `--jam-on` (the label on a `--jam` fill). Sticky kinds, stage colours and status colours do not follow it: they keep their
  meaning. Each accent has a light and a dark variant (`appearance.palette.js`); a test holds their contrast and `styles.css` to the palette.
- **Stickies on a dark page** come in three variants, chosen by `<html data-notes>`: ☰ → Settings… → Appearance → **Notes in dark: Paper / Pastel / Neon** (default **pastel**: `NOTES_VARIANT` in `appearance.notes.js`, mirrored in
  `index.html`'s head script; kept per device in `eventbook:notes`, set before first paint; in a light page the row says "applies in dark" and the light stickies stay): **paper** (the light-theme colours and dark ink, as paper notes on a dark desk), **pastel**
  (softer fills, dark ink) and **neon** (near-black fills, a vivid edge and glow in each kind's hue, neon-tinted text). They apply to the Pad's notes and the board's
  stickies and chips; the Pad's page, frames, toolbar and arrows stay dark. `node tools/notes-variants.cjs <dir>` pictures all three.
- **Share pictures follow your look** (Jocelyn, 2026-12-03: "the share image should follow the theme no?"): the poster, slides, Outline, Pad, bookcase and shelf
  pictures are drawn in the page's resolved theme, the dark sticky style (paper / pastel / neon: neon stickies get their edge and a soft glow) and the accent (the
  credit line's colour). The share sheet (and the bookcase and shelf sheets) have a **Light / Dark** switch above the preview, starting on the page's look; it
  changes this share only and is not remembered. `picturePalette.js` builds the palette (pure; from `NOTES` and the accents, over the picture's paper wall or
  chalkboard in `shareImage/render.js`); `shareImage/shareLook.js` is the hook that reads this device's choices; the renderers take the palette and read nothing
  of the page. Light with no accent is what pictures always were. Canvas art (the wooden case, spines, shelf photos) keeps its own materials.

## How it is built

- **Tokens**: the surface, text, border, sticky, lane, status and stage colours are CSS custom properties. The light values are the ones at the top of
  `styles.css`; the dark values are in the last section of `styles.css` ("APPEARANCE: THEME + ACCENT TOKENS") under `:root[data-theme="dark"]` and, for
  System, `@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) … }`. The long tail of colours that used to be literals inside rules is
  `--c-<bg|fg|bd>-<hex>`: named for its role and its light value, with a dark counterpart. Add a colour to a rule as a token (and give it a dark value
  there), not as a literal.
- **Left fixed on purpose**: the canvas art's materials (wood, cloth, kraft, shelf photos), the house signs' own
  materials (`.hs-*`: hanging board, iron, stone, bronze), the imprint stamps, the spines' cloth and kraft, shadows and white-on-colour labels.
- **The control**: `appearanceChoices.read.js` (the view: three themes and six accents, the chosen ones marked, each swatch in the page's theme),
  `appearance.parts.js` (the component, "Appearance control"), `appearance.screen.js` (composes it into the Settings sheet's first section and takes the taps; the sheet is redrawn so the page changes live behind it; it left the ☰ menu on 2026-12-18, Jocelyn: "appearance should maybe be hidden in settings?"),
  `appearance.styles.js` (its own CSS). Tests: `tests/gwt/appearance.test.mjs` (view, component, palette contrast), `tests/appearance.test.js` (System
  follows the device, Dark persists across a reload and is set at parse time, the accent, and no text below 3:1 on the shelves, the board and the Outline).
- **Pictures and numbers**: `node tools/appearance-shots.cjs <dir> [light-accent dark-accent]` (light and dark, desktop and phone) and
  `node tools/appearance-contrast.mjs` (the text tokens on their surfaces, WCAG).

## To remove

Delete this folder, `tests/feature-appearance-boundary.test.js`, `tests/appearance.test.js`, `tests/gwt/appearance.test.mjs` and `tools/appearance-*`, then
replace `src/features/shareImage/shareLook.js` as its header says, remove the lines marked `feature: appearance` (grep for it: the head script, `color-scheme` and the section in `src/ui/settings.js`, the mount in `src/main.js`, the
screen entry in `tests/gwt/usedBy.mjs`) and the "APPEARANCE: THEME + ACCENT TOKENS" section at the end of `styles.css` (the `--c-…` tokens then need their
light values back as literals, or keep the `:root` block of it). Nothing else changes: the light look is the tokens' light values.
