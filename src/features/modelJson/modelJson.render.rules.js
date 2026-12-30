// ===========================================
// MODEL JSON - Writing a book as the clean model (pure: a projected book in, an object out)
// render(state) → { format: "event-book-model", version: 1, name, description?, chapters: [{ name, description?, slices: [...] }] }
// Only what a person sees on the board and in the outline: names, kinds, fields, marks, scenarios. No ids, no Pad, no positions,
// no field sources, no tags, and no key that has nothing to say (absent or empty keys are left out). Docs: docs/model-json.md.
// ===========================================

import { fieldSuffix } from '../../core/constants.js';
import { getBoardGroups, getScenariosForSlice, sliceTitle } from '../../core/projections.js';
import { processorReads, processorTriggers } from '../board/processorReads.js';
import { isScreenField } from '../screenSelect/screenSelect.label.js'; // feature: screen-select
import { screenFieldText } from '../screenSelect/screenSelect.rules.js'; // feature: screen-select
import { isQueryField } from '../viewQueries/queryFields.js';
import { goalsOf } from '../outlineGoals/rules.js'; // feature: outline-goals
import { contextNameOf, externalContextNames } from '../chapterContext/chapterContext.rules.js'; // feature: chapter-context

export const MODEL_JSON_FORMAT = 'event-book-model';
export const MODEL_JSON_VERSION = 1;

// A field as one short string: "name", "name: type", "?name" (a view's query), "name[]{a, b}" (a list), and a screen's
// "<hidden>", "name*" (required), "name?" (optional), "name []{View}" / "name (){View}" (pick many / one from a view)
export function fieldText(e, p) {
  if (isScreenField(p) || (p.type === 'image' && e?.type === 'screen')) return screenFieldText(p) + (p.example ? fieldSuffix({ example: p.example }) : '');   // feature: screen-select
  const q = isQueryField(e, p.name) ? '?' : '';
  if (p.type === 'array') return `${q}${p.name}[]${p.items?.length ? `{${p.items.join(', ')}}` : ''}`;
  return `${q}${p.name}${fieldSuffix(p)}`;
}

// Leave out what has nothing to say
const present = v => v !== undefined && v !== null && v !== '' && !(Array.isArray(v) && !v.length) && !(v && typeof v === 'object' && !Array.isArray(v) && !Object.keys(v).length);
const compact = o => Object.fromEntries(Object.entries(o).filter(([, v]) => present(v)));
const values = v => (v && Object.keys(v).length ? { ...v } : undefined);

export function render(state) {
  const el = id => state.elements[id];
  const sticky = e => compact({
    name: e.name,
    description: e.description, // feature: sticky-descriptions
    fields: (e.properties || []).map(p => fieldText(e, p))
  });
  const event = e => compact({
    ...sticky(e),
    external: e.external || undefined,
    storedElsewhere: e.storage ? true : undefined, // feature: stored-elsewhere
  });
  const refs = new Map();   // slice id → "S1"…, in board order

  const scenariosOf = (slice, subject, moment) => getScenariosForSlice(slice.id, state).map(scn => {
    const t = scn.then;
    let then;
    if (t?.type === 'rejection') then = { rejected: t.reason || 'rejected' };
    else if (t?.type === 'nothing') then = { nothing: t.reason || 'accepted, changes nothing' };
    else if (t?.type === 'event') then = compact({ event: el(t.eventId)?.name || 'Removed', values: values(t.values) });
    else if (t?.type === 'readModel') then = { ...compact({ view: el(t.readModelId)?.name || subject, values: t.rows ? undefined : values(t.values) }), ...(Array.isArray(t.rows) ? { rows: t.rows.map(r => ({ ...r })) } : {}) };   // rows: [] stays: it says the view shows nothing
    let when;
    if (!moment && scn.when?.commandId) when = compact({ command: el(scn.when.commandId)?.name, values: values(scn.when.values) });
    else if (!moment && scn.when?.query) when = { query: scn.when.query };
    return compact({
      name: scn.name || undefined, mustHave: scn.mustHave || undefined,
      given: (scn.given || []).map(g => compact({ event: el(g.elementId)?.name || 'Removed', values: values(g.values) })),
      when, then
    });
  });

  const sliceObject = slice => {
    const els = slice.elements.map(id => el(id)).filter(Boolean);
    const of = type => els.filter(e => e.type === type);
    const name = String(slice.name || sliceTitle(slice, state)).replace(/\n/g, ' ').trim();
    const comments = (slice.description || '').split('\n').filter(l => l.trim());
    const parts = {};
    let kind, moment = null, subject = name;
    if (slice.type === 'SV') {
      const view = of('readModel')[0];
      kind = 'view';
      if (view) {
        parts.view = compact({
          name: view.name,
          description: view.description, // feature: sticky-descriptions
          fields: (view.properties || []).map(p => fieldText(view, p)),
          list: view.list || undefined
        });
        subject = view.name;
      }
      if (of('screen')[0]) parts.screen = sticky(of('screen')[0]);
      parts.events = of('event').map(event);
    } else {
      const proc = of('processor')[0], commands = of('command'), screens = of('screen');
      if (proc) {
        const triggers = processorTriggers(state, proc.id), reads = processorReads(state, proc.id);
        if (/^⏰ /.test(comments[0] || '')) moment = comments.shift().slice(2).trim();
        kind = moment ? 'time' : 'automation';
        parts.processor = compact({
          name: proc.name,
          description: proc.description, // feature: sticky-descriptions
          reads: reads.map(r => r.name),
          trigger: moment || triggers[0]?.name
        });
        if (commands[0]) parts.command = sticky(commands[0]);
        parts.events = [...(moment ? [] : triggers.slice(0, 1).map(t => event(el(t.id)))), ...of('event').filter(e => !triggers.some(t => t.id === e.id)).map(event)];
      } else {
        kind = 'change';
        if (screens[0]) parts.screen = sticky(screens[0]);
        if (commands[0]) { parts.command = sticky(commands[0]); subject = commands[0].name; }
        parts.events = of('event').map(event);
      }
    }
    const flow = slice.flowId && state.flows?.[slice.flowId];
    return compact({
      ref: refs.get(slice.id), name, kind, description: comments.join('\n'), refined: slice.refined || undefined,
      flow: flow && flow.chapterId === slice.chapterId ? flow.name : undefined,
      alternateOf: slice.alternateOf ? refs.get(slice.alternateOf) : undefined, // feature: clone-slice
      screen: parts.screen, command: parts.command, events: parts.events, view: parts.view, processor: parts.processor,
      scenarios: scenariosOf(slice, subject, moment)
    });
  };

  const chapters = getBoardGroups(state).filter(g => g.slices.length);
  let n = 0;
  chapters.forEach(g => g.slices.forEach(s => refs.set(s.id, `S${++n}`)));
  return {
    format: MODEL_JSON_FORMAT, version: MODEL_JSON_VERSION, name: String(state.modelName || 'Untitled model').replace(/\n/g, ' '),
    ...(state.modelDescription ? { description: state.modelDescription } : {}),
    ...(externalContextNames(state).length ? { externalContexts: externalContextNames(state) } : {}), // feature: chapter-context
    chapters: chapters.map(g => compact({
      name: g.chapter?.name || 'Slices',
      description: g.chapter ? String(goalsOf(state).descriptions[g.chapter.id] || '').trim() : undefined,
      context: g.chapter ? contextNameOf(state, g.chapter.id) : undefined, // feature: chapter-context
      slices: g.slices.map(sliceObject)
    }))
  };
}
