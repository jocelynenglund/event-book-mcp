// ===========================================
// MODEL JSON - Import Model Json (SC) and Export Model Json (SC)
// Export: the open book as the clean model (modelJson.render.rules.js). Import: the file is turned into plan steps (the ones the agent
// tools' add_steps and the plain-text import build, src/features/planFile/build.js) and built into a NEW book in one go, saved once at
// the end. Nothing is created when no slice can be read. A slice that can't be built is listed (never dropped silently); the rest is made.
// Refined is the person's own tick: the file says which slices were Refined, an import never sets it.
// ===========================================

import * as es from '../../core/eventStore.js';
import { stampNewBook } from '../imprint/imprint.command.js'; // feature: imprint
import * as pr from '../../core/projections.js';
import * as c from '../board/command.js';
import * as ol from '../outline/command.js';
import { setQueryFields } from '../viewQueries/command.js';
import { parsePropertyText } from '../../core/constants.js';
import { setExamples } from '../properties/command.js';
import { addStep, addScenario, chapterId, checkScenario, elementByName } from '../planFile/build.js';
import { setScreenFieldsFromText } from '../screenSelect/screenSelect.command.js'; // feature: screen-select
import { setAlternateOf } from '../cloneSlice/cloneSlice.command.js'; // feature: clone-slice
import { jsonDescribed } from '../stickyDescriptions/stickyDescriptions.format.js'; // feature: sticky-descriptions
import { putDescriptions } from '../stickyDescriptions/stickyDescriptions.command.js'; // feature: sticky-descriptions
import { describeChapter } from '../outlineGoals/command.js'; // feature: outline-goals
import { render, MODEL_JSON_FORMAT, MODEL_JSON_VERSION } from './modelJson.render.rules.js';
import { putChapterContext } from '../chapterContext/chapterContext.command.js'; // feature: chapter-context
import { saysExternal } from '../chapterContext/chapterContext.rules.js'; // feature: chapter-context

export { MODEL_JSON_FORMAT, MODEL_JSON_VERSION };
export const NO_SLICES = 'No slices found: a model JSON has chapters with slices';
const STORED = 'stored elsewhere';

// Is this parsed JSON a clean model? (by what it says, never by the file's name)
export const looksLikeModelJson = json => !!json && !Array.isArray(json) && typeof json === 'object' && json.format === MODEL_JSON_FORMAT;

const state = () => pr.projectState();
const nameOfFile = f => String(f || '').replace(/^.*[\\/]/, '').replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim();
const list = v => (Array.isArray(v) ? v : []);

// The open book as the clean model (an object)
export function exportModelJson() { return render(state()); }

// Fields on the stickies a step made: each sticky keeps the fields its own entry lists; one already there keeps what it has
function putFields(items) {
  items.forEach(({ type, name, fields }) => {
    const el = ol.findByName(type, name, state());
    if (!el || !fields.length) return;
    const text = fields.join(', ');
    if (type === 'screen') { setScreenFieldsFromText(el.id, text); return; }   // feature: screen-select
    const { parsed, known } = parsePropertyText(text, 'string', el.properties.map(p => p.name));
    setExamples(el.id, known, { element: el, onlyMissing: true });
    parsed.forEach(({ name: field, type: propertyType, items: sub, example }) =>
      es.appendEvent(es.EventTypes.PropertyAdded, { elementId: el.id, propertyId: c.newId('prop'), name: field, propertyType, ...(sub ? { items: sub } : {}), ...(example ? { example } : {}) }));
    setQueryFields(el.id, parsePropertyText(text, 'string', []).parsed);
  });
}

const eventSpec = e => ({
  name: e.name,
  ...(e.external ? { external: true } : {}),
  ...(e.storedElsewhere ? { storage: { kind: STORED } } : {}), // feature: stored-elsewhere
});
const withFields = (type, s) => (s?.name ? [{
  type, name: s.name, fields: list(s.fields),
  ...jsonDescribed(s), // feature: sticky-descriptions
}] : []);

function scenarioOf(x) {
  const t = x.then || {};
  const then = 'rejected' in t ? { rejected: t.rejected } : 'nothing' in t ? { nothing: t.nothing } : t.view !== undefined ? { readModel: t.view, ...(t.values ? { values: t.values } : {}), ...(t.rows ? { rows: t.rows } : {}) } : t.event ? { event: t.event, ...(t.values ? { values: t.values } : {}) } : undefined;
  return { name: x.name || 'Scenario', ...(x.mustHave ? { mustHave: true } : {}),
    ...(list(x.given).length ? { given: x.given.map(g => ({ event: g.event, values: g.values || {} })) } : {}),
    ...(x.when?.command ? { when: { command: x.when.command, values: x.when.values || {} } } : x.when?.query ? { when: { query: x.when.query } } : {}),
    ...(then ? { then } : {}) };
}

// One slice of the file as a step (the plan's shape) plus what it puts on its stickies; throws a line saying why it can't
function stepOf(s) {
  const kind = String(s.kind || '').toLowerCase();
  const events = list(s.events);
  const fields = [];
  let step;
  if (kind === 'view') {
    if (!s.view?.name) throw new Error('A view slice needs a view with a name');
    step = { name: s.name, kind: 'see', readModel: s.view.name, ...(s.view.list ? { list: true } : {}), events: events.map(eventSpec), ...(s.screen?.name ? { screen: s.screen.name } : {}) };
    fields.push(...withFields('screen', s.screen), ...withFields('readModel', s.view), ...events.flatMap(e => withFields('event', e)));
  } else if (kind === 'automation' || kind === 'time') {
    const p = s.processor;
    if (!p?.name) throw new Error('An automation needs a processor with a name');
    const trigger = kind === 'automation' && p.trigger ? events.find(e => e.name === p.trigger) || { name: p.trigger } : null;
    const results = events.filter(e => e !== trigger);
    const using = list(p.reads).filter(r => typeof r === 'string' && r.trim());   // every view it reads, in order
    step = { name: s.name, kind: 'auto', processor: p.name, ...(s.command?.name ? { command: s.command.name } : {}), events: results.map(eventSpec),
      ...(using.length ? { using, todo: true } : {}), ...(trigger ? { when: eventSpec(trigger) } : {}) };
    if (kind === 'time') step.description = [`⏰ ${p.trigger || ''}`.trim(), s.description].filter(Boolean).join('\n');
    fields.push(...(trigger ? withFields('event', trigger) : []), ...withFields('command', s.command), ...results.flatMap(e => withFields('event', e)));
    fields.push(...withFields('processor', p)); // feature: sticky-descriptions
  } else if (kind === 'change') {
    if (!s.command?.name) throw new Error('A change slice needs a command with a name');
    step = { name: s.name, kind: 'do', command: s.command.name, events: events.map(eventSpec), ...(s.screen?.name ? { screen: s.screen.name } : {}) };
    fields.push(...withFields('screen', s.screen), ...withFields('command', s.command), ...events.flatMap(e => withFields('event', e)));
  } else throw new Error(`kind "${s.kind ?? ''}" is not change, view, automation or time`);
  if (s.description && kind !== 'time') step.description = s.description;
  return { step, fields };
}

// → { refused } (nothing created), or { id, name, counts: { chapters, slices, scenarios }, skippedLines, refined (slices the file says were Refined) }
export function importModelJson({ json, fileName } = {}) {
  if (!looksLikeModelJson(json)) return { refused: 'Not a model JSON: "format" must be "event-book-model"' };
  if (Number(json.version) > MODEL_JSON_VERSION) return { refused: `This model JSON is version ${json.version}: this Event Book reads version ${MODEL_JSON_VERSION}` };
  const chapters = list(json.chapters).filter(ch => list(ch?.slices).length);
  if (!chapters.length) return { refused: NO_SLICES };
  const before = es.getCurrentModelId();
  const id = es.createModel();
  stampNewBook(); // feature: imprint
  const counts = { chapters: 0, slices: 0, scenarios: 0 };
  const problems = [];
  const made = new Map();   // the file's ref → the slice made
  const alternates = [];
  try {
    es.withoutSaving(() => {
      c.nameModel(String(json.name || nameOfFile(fileName) || 'Model').trim());
      if (json.description) c.describeModel(String(json.description));
      for (const ch of chapters) {
        const chId = chapterId(String(ch.name || 'Slices'));
        counts.chapters++;
        if (ch.description) describeChapter({ chapterId: chId, description: ch.description });   // feature: outline-goals
        if (ch.context) putChapterContext(chId, String(ch.context), saysExternal(json.externalContexts, ch.context)); // feature: chapter-context
        for (const s of ch.slices) {
          const at = { chapter: ch.name, slice: s.name };
          let sliceId;
          try {
            const { step, fields } = stepOf(s);
            list(step.using).forEach(u => { if (!ol.findByName('readModel', u, state())) elementByName('readModel', u); });   // an automation reads a view the file has not got yet
            sliceId = addStep(step, chId);
            putFields(fields);
            putDescriptions(fields).forEach(kept => problems.push({ ...at, line: s.name, kept })); // feature: sticky-descriptions
            counts.slices++;
          } catch (e) { problems.push({ ...at, line: s.name, kept: `not built: ${e.message}` }); continue; }
          if (s.ref) made.set(s.ref, sliceId);
          if (s.flow) {
            const flow = Object.values(state().flows || {}).find(f => f.chapterId === chId && f.name === s.flow);
            c.setSliceFlow(sliceId, flow ? flow.id : c.createFlow(chId, String(s.flow)));
          }
          if (s.alternateOf) alternates.push({ ...at, sliceId, of: s.alternateOf }); // feature: clone-slice
          for (const x of list(s.scenarios)) {
            try { const scn = scenarioOf(x); checkScenario(scn); addScenario(state().slices[sliceId], scn); counts.scenarios++; }
            catch (e) { problems.push({ ...at, line: x?.name, kept: e.message }); }
          }
        }
      }
      alternates.forEach(a => {
        const original = made.get(a.of);
        const why = original ? setAlternateOf({ sliceId: a.sliceId, alternateOf: original }) : `no slice ${a.of} to be an alternate of`;   // feature: clone-slice
        if (typeof why === 'string') problems.push({ chapter: a.chapter, slice: a.slice, line: a.slice, kept: `alternateOf ${a.of}: ${why}` }); // feature: clone-slice
      });
    });
  } catch (e) {
    es.deleteModel(id);
    if (before) es.openModel(before);
    throw e;
  }
  if (!counts.slices) { es.deleteModel(id); if (before) es.openModel(before); return { refused: NO_SLICES, skippedLines: problems }; }
  return { id, name: state().modelName, counts, skippedLines: problems, refined: chapters.flatMap(ch => ch.slices).filter(s => s.refined).length };
}
