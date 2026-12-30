// ===========================================
// PROJECTIONS (Read Models)
// ===========================================

import { getEventStream, streamStamp, EventTypes, storedEvents, readModelEvents } from './eventStore.js';
import { byName, fieldKey } from './constants.js';
import { isSliceEdit, editedSlices } from './sliceEdits.js';
import { scenarioEdits } from './sliceEdits.js'; // feature: field-examples
import { outlineGoalsProject } from '../features/outlineGoals/projection.js'; // feature: outline-goals
import { editionOf } from '../features/editions/rules.js';
import { padFold } from '../features/pad/sketch.js';
import { projectPages } from '../features/pages/pages.projection.js'; // feature: pages
import { projectComponentSnapshots } from '../features/componentSnapshots/componentSnapshots.projection.js'; // feature: component-snapshots
import { projectCloneSlice } from '../features/cloneSlice/cloneSlice.projection.js'; // feature: clone-slice
import { projectScreenSelect } from '../features/screenSelect/screenSelect.projection.js'; // feature: screen-select
import { projectScreenPictures } from '../features/screenPictures/screenPictures.projection.js'; // feature: screen-pictures
import { projectStickyDescriptions } from '../features/stickyDescriptions/stickyDescriptions.projection.js'; // feature: sticky-descriptions
import { projectFactGaps } from '../features/factGaps/factGaps.projection.js'; // feature: fact-gaps
import { projectWorkItemLinks } from '../features/workItemLinks/workItemLinks.projection.js'; // feature: work-item-links
import { projectChapterContext } from '../features/chapterContext/chapterContext.projection.js'; // feature: chapter-context
import { projectStoredElsewhere } from '../features/storedElsewhere/storedElsewhere.projection.js'; // feature: stored-elsewhere
import { chapterMoved, chaptersArranged, partStarted, partRenamed, partRemoved, chapterRemoved, layoutByName, layoutOnSnapshot } from '../features/arrange/arrangement.js';

// Element ordering hierarchy (top to bottom)
// Screens/Processors → Commands/ReadModels → Events
function getElementOrder(elementType) {
  const order = {
    'screen': 1,
    'processor': 1,
    'command': 2,
    'readModel': 3,
    'event': 4
  };
  return order[elementType] || 5;
}

export function sortSliceElements(elements, state) {
  return [...elements].sort((a, b) => {
    const typeA = state.elements[a]?.type;
    const typeB = state.elements[b]?.type;
    return getElementOrder(typeA) - getElementOrder(typeB);
  });
}

// The open model by default; the library passes other models' events
// What changes a book's structure: its chapters and slices (Approve Structure is taken back by them)
const STRUCTURAL = new Set([EventTypes.SliceCreated, EventTypes.SliceDeleted, EventTypes.SliceNamed, EventTypes.SliceMoved, EventTypes.SliceChapterSet,
  EventTypes.ChapterCreated, EventTypes.ChapterRenamed, EventTypes.ChapterMoved, EventTypes.ChaptersArranged, EventTypes.ChapterDeleted]);

// A book's state for the shelves (read only: don't change what it gives back), projected once
// and remembered until its events change: appended or undone in place (length, last event),
// or replaced (a new array)
const booksSeen = new WeakMap();   // stored events → { length, last, state }
export function bookState(id) {
  const stored = storedEvents(id);
  if (!stored) return projectState(readModelEvents(id));
  const last = stored[stored.length - 1]?.id;
  const seen = booksSeen.get(stored);
  if (seen && seen.length === stored.length && seen.last === last) return seen.state;
  const state = projectState([...stored]);
  booksSeen.set(stored, { length: stored.length, last, state });
  return state;
}

// SV: Board Build Chip — the chip on a slice's header on the Board: nothing until it's refined, Ready once
// refined, Done once confirmed built from the tests. The Board's own view (it replaced the generic SliceView).
export function boardBuildChip(state, sliceId) {
  const s = state.slices[sliceId];
  if (!s) return null;
  return { sliceId, chip: !s.refined ? 'none' : s.built ? 'done' : 'ready' };
}

// Refined State: is this slice planned out (marked refined, and not edited since)? The Outline's
// Refined pill and its ✓ badge read it, and only it (a view of its own, not SliceView's).
export function refinedState(state, sliceId) {
  const s = state.slices[sliceId];
  return s ? { sliceId, refined: !!s.refined } : null;
}

// A scenario in words that can be compared (name, Given events, When command, Then): what a verdict is about
export function scenarioShape(scn, state) {
  const name = id => state.elements[id]?.name || '';
  const t = scn.then;
  return JSON.stringify([scn.name, (scn.given || []).map(g => name(g.elementId)).filter(Boolean), scn.when?.commandId ? name(scn.when.commandId) : '',
    t?.type === 'event' ? name(t.eventId) : t?.type === 'rejection' ? 'rejected' : t?.type === 'nothing' ? 'nothing' : t?.type === 'readModel' ? name(t.readModelId) : '']);
}

// A change to a drafted scenario makes it the person's: its mark goes ("Looks right", or an edit that isn't the drafting itself) // feature: field-examples
function projectDraftMark(state, event) { // feature: field-examples
  const scenario = state.scenarios[event.data?.scenarioId]; // feature: field-examples
  if (scenario?.draft && !event.data.draft && (event.type === EventTypes.ScenarioDraftConfirmed || scenarioEdits.has(event.type)) && event.type !== EventTypes.ScenarioDeleted) delete scenario.draft; // feature: field-examples
} // feature: field-examples

// How many times events were replayed, and how long that took (the performance guard and ?perf read them)
let projections = 0, projectionMs = 0;
export const projectionStats = () => ({ count: projections, ms: projectionMs });
// feature: projection-cache. The open book's state is remembered by its events' stamp (eventStore.streamStamp), a few books deep, so a
// screen's many reads and a reopened book replay the history once. Callers read the state, never change it (the way fieldSources
// already remembers by it). Pass events to replay those instead (never remembered).
const remembered = new Map();   // stamp key → { first, last, state }, oldest first
const REMEMBER = 4;
let cacheHits = 0;
export const projectionCacheHits = () => cacheHits;
export function forgetProjections() { remembered.clear(); }
export function projectState(eventStream) {
  if (eventStream === undefined) {
    const { key, first, last } = streamStamp();
    const hit = remembered.get(key);
    if (hit && hit.first === first && hit.last === last) { cacheHits++; remembered.delete(key); remembered.set(key, hit); return hit.state; }
    const state = projectEvents(getEventStream());
    remembered.delete(key);
    remembered.set(key, { first, last, state });
    if (remembered.size > REMEMBER) remembered.delete(remembered.keys().next().value);
    return state;
  }
  return projectEvents(eventStream);
}
function projectEvents(eventStream) {
  projections++;
  const startedAt = typeof performance !== 'undefined' ? performance.now() : 0;
  try { return replay(eventStream); } finally { projectionMs += (typeof performance !== 'undefined' ? performance.now() : 0) - startedAt; }
}
function replay(eventStream) {
  const state = {
    elements: {},      // id -> element
    slices: {},        // id -> slice
    connections: [],   // { from, to, relation }
    scenarios: {},     // id -> scenario
    sliceOrder: [],    // slice ids, left to right on the board
    chapters: {},      // id -> { id, name }
    chapterOrder: [],  // chapter ids, left to right
    pad: { notes: {}, frames: {} },   // the sketch: noteId -> { id, x, y, colour, text }, frameId -> { id, x, y, w, h, name, chapterId } (features/pad)
    parts: [],         // { id, name, firstChapter }: names over runs of chapters, by place (features/arrange)
    arranged: false,   // the chapters were laid out by someone: a build's snapshot keeps that layout
    flows: {},         // id -> { id, chapterId, name }
    modelName: null,
    modelDescription: null,
    tags: [],
    preface: null,     // why the book is being written (the first page); the description says what it is
    updateRoles: {},   // 'eventId>readModelId' -> 'adds' | 'completes' (to-do lists)
    modelSource: null, // built from code: { repo, commit, createdAt, build } (a test export)
    sliceDecisions: [], // compare: { sliceId, otherShelf, otherSliceName, same } (possible renames answered)
    edition: null,     // { published, edition, draft, commit, lastBuild } (features/editions/rules.js)
    rejected: null,    // { reason, by, at }: the plan was turned down and sits read only on the shelf until reopened (features/rejectPlan) // feature: reject-plan
    retired: null,     // { app, edition, retiredAt }: the plan was built and put away (features/retire)
    shipped: null,     // { app, edition, commit, defaultChapterId, slices: { sliceId: true } }: a plan started from a build: its shipped slices stay as shipped (features/buildVersions)
    follow: null,      // { app, followedBy }: the app whose build book this plan follows (features/buildVersions)
    specs: {},         // sliceId → { app, at }: its refined scenarios written as pending specs (features/specs)
    progress: {},      // sliceId → { step, note, pr, tests, by, at, history: [{ step, note, pr, tests, by, at }] }: a builder's reports on a slice, newest last (features/buildProgress)
    press: null,       // { stage: press | building | built, app, slices, sentBy, builder, fromCommit, build, back } (features/press)
    structure: null,   // { approved, by, at, changed }: round one, the chapters and slices approved (features/article)
    bookKind: null,    // 'fact' | 'literature' as chosen when the book was made (features/literature); kind below is what it reads as
    kind: 'fact',
    author: null,      // who wrote a literature book's text: who imported it (features/literature)
    suggestions: {},   // suggestionId -> { id, n, sliceId, sentenceId, find, replace, why, by, status: open | accepted | skipped }
    sentences: {},     // sentenceId -> { id, sliceId, text, by, at }: a literature point's sentences, in order (features/literature)
    requirements: {},  // chapterId -> text: a literature chapter's requirement block (features/literature/votes.js)
    votes: {},         // chapterId -> voterId -> { nickname, why, at }: who backs which chapter
    voting: { closed: false, until: null },   // open unless she closed it (or its until has passed)
    paragraphs: {},    // paragraphId → { id, sliceId, text, by, at }: an article point's text (features/article)
    comments: {},      // id -> { id, sliceId, scenarioId, part, text, nickname, deviceId, at, resolved, resolvedBy, deleted }
    verdicts: {},      // edition -> scenarioId -> tester (nickname) -> { verdict: works | fails, note, testedBy, at, sliceId } (each tester's latest counts)
    verdictShapes: {}, // edition -> scenarioId -> the scenario as it was when that edition was published (so a verdict can carry over while it's unchanged)
    pendingSlice: null
  };

  // Elements that have ever sat in a slice: a processor whose slices were
  // deleted shouldn't come back as an inferred automation column
  const everSliced = new Set();

  // Only a book that has had a refined slice (or a snapshot, which may carry some) needs the edit check below: a build's
  // book never does, and the check's per-sticky scan of every slice made replaying it quadratic (the nightly poster spun)
  let mayHaveRefined = false;
  for (const event of eventStream) {
    if (!mayHaveRefined && (event.type === EventTypes.ModelSnapshot || event.type === EventTypes.SliceMarkedRefined || event.type === EventTypes.SliceMarkedReady)) mayHaveRefined = true;
    outlineGoalsProject(state, event); // feature: outline-goals
    // A change to the chapters or slices takes back the structure's approval (round one)
    if (state.structure?.approved && STRUCTURAL.has(event.type)) state.structure = { ...state.structure, approved: false, changed: true };
    // An edit to a refined slice makes it not refined (derived: no event is recorded for it)
    if (mayHaveRefined && isSliceEdit(event)) {
      for (const id of editedSlices(event, state)) if (id && state.slices[id]?.refined) state.slices[id].refined = false;
    }
    switch (event.type) {
      // The model as it stood, in one go (a copy: later events change it)
      case EventTypes.ModelSnapshot: {
        const snap = JSON.parse(JSON.stringify(event.data.state || {}));
        const layout = layoutByName(state);
        Object.keys(state).forEach(k => { if (k in snap) state[k] = snap[k]; });
        // A build's snapshot (no layout of its own) comes onto the chapters as laid out, matched by name
        if (layout && !snap.arranged) layoutOnSnapshot(state, layout);
        // A mapping remembers its legacy source without listing it (the next FieldMapped replaces it)
        Object.values(state.elements).forEach(el => Object.values(el.mappings || {}).forEach(m => {
          const legacy = m.legacy ?? null;
          delete m.legacy;
          Object.defineProperty(m, 'legacy', { value: legacy && (m.sources.find(x => x.elementId === legacy.elementId && x.field === legacy.field) || legacy), writable: true, enumerable: false });
        }));
        state.pendingSlice = null;
        Object.values(state.slices).forEach(s => s.elements.forEach(id => everSliced.add(id)));
        break;
      }

      case EventTypes.ElementCreated:
        state.elements[event.data.elementId] = {
          id: event.data.elementId,
          type: event.data.elementType,
          name: event.data.name,
          properties: []
        };
        break;
        
      case EventTypes.ElementDeleted:
        delete state.elements[event.data.elementId];
        break;

      case EventTypes.ElementListSet:
        if (state.elements[event.data.elementId]) state.elements[event.data.elementId].list = !!event.data.list;
        break;

      case EventTypes.ScreenSketchSet:
        if (state.elements[event.data.elementId]) state.elements[event.data.elementId].sketch = String(event.data.text ?? '');
        break;

      case EventTypes.ElementTodoSet:
        if (state.elements[event.data.elementId]) state.elements[event.data.elementId].todo = !!event.data.todo;
        break;

      case EventTypes.UpdateRoleSet:
        state.updateRoles[`${event.data.eventId}>${event.data.readModelId}`] = event.data.role;
        break;

      case EventTypes.ConnectionRemoved:
        state.connections = state.connections.filter(c =>
          !(c.from === event.data.fromId && c.to === event.data.toId && c.relation === event.data.relation));
        break;

      case EventTypes.ElementExternalSet:
        if (state.elements[event.data.elementId]) {
          state.elements[event.data.elementId].external = !!event.data.external;
        }
        break;

      case EventTypes.ElementPublishedSet:
        if (state.elements[event.data.elementId]) {
          const el = state.elements[event.data.elementId];
          el.published = !!event.data.published;
          const to = Array.isArray(event.data.to) ? event.data.to.filter(Boolean) : [];
          if (el.published && to.length) el.to = to; else delete el.to;
        }
        break;

      case EventTypes.PropertyAdded:
        if (state.elements[event.data.elementId]) {
          state.elements[event.data.elementId].properties.push({
            id: event.data.propertyId,
            name: event.data.name,
            type: event.data.propertyType,
            ...(event.data.items ? { items: event.data.items } : {}),
            ...(event.data.example ? { example: event.data.example } : {})
          });
        }
        break;
      
      case 'PropertyUpdated':
        if (state.elements[event.data.elementId]) {
          const props = state.elements[event.data.elementId].properties;
          const idx = props.findIndex(p => p.id === event.data.propertyId);
          if (idx >= 0) {
            props[idx] = {
              ...props[idx],
              id: event.data.propertyId,
              name: event.data.name,
              type: event.data.propertyType,
              ...(event.data.items !== undefined ? { items: event.data.items } : {}),
              ...(event.data.example ? { example: event.data.example } : {})
            };
            if (event.data.example === '') delete props[idx].example;
          }
        }
        break;
        
      case EventTypes.PropertyGeneratedSet: {
        const prop = state.elements[event.data.elementId]?.properties.find(p => p.id === event.data.propertyId);
        if (prop) prop.generated = !!event.data.generated;
        break;
      }

      // A field that has no source in the model on purpose, with how it comes about (keyed by its name, matched loosely)
      case EventTypes.FieldSetBySystem:
        if (state.elements[event.data.elementId]) (state.elements[event.data.elementId].setBySystem ||= {})[fieldKey(event.data.field)] = { field: event.data.field, how: event.data.how || 'the system' };
        break;

      case EventTypes.FieldSetBySystemCleared:
        if (state.elements[event.data.elementId]?.setBySystem) {
          delete state.elements[event.data.elementId].setBySystem[fieldKey(event.data.field)];
          if (!Object.keys(state.elements[event.data.elementId].setBySystem).length) delete state.elements[event.data.elementId].setBySystem;
        }
        break;

      // A field that comes from another sticky's field (keyed by its name, matched loosely): { field, from: { elementId, field } }
      // Several can be sources: sources lists them (the first is also `from`). A legacy FieldMapped is one source that a later
      // FieldMapped (or a Cleared) replaces; FieldSourceAdded / FieldSourceRemoved add and take away exactly one each.
      case EventTypes.FieldMapped:
      case EventTypes.FieldSourceAdded:
      case EventTypes.FieldSourceRemoved:
      case EventTypes.FieldMappingCleared: {
        const el = state.elements[event.data.elementId], key = fieldKey(event.data.field);
        if (!el) break;
        const m = (el.mappings ||= {})[key] ||= Object.defineProperty({ field: event.data.field, from: null, sources: [] }, 'legacy', { value: null, writable: true, enumerable: false });
        const src = event.data.from && { elementId: event.data.from.elementId, field: event.data.from.field ?? null };
        const same = (a, b) => a.elementId === b.elementId && fieldKey(a.field ?? '') === fieldKey(b.field ?? '');
        if (event.type === EventTypes.FieldMapped) {
          m.sources = m.sources.filter(x => x !== m.legacy);
          m.legacy = src;
          m.field = event.data.field;
          m.sources.unshift(src);
        } else if (event.type === EventTypes.FieldMappingCleared) {
          m.sources = m.sources.filter(x => x !== m.legacy);
          m.legacy = null;
        } else if (event.type === EventTypes.FieldSourceAdded) {
          if (!m.sources.some(x => same(x, src))) m.sources.push(src);
        } else {
          m.sources = m.sources.filter(x => !same(x, src));
        }
        m.from = m.sources[0] || null;
        if (!m.sources.length) {
          delete el.mappings[key];
          if (!Object.keys(el.mappings).length) delete el.mappings;
        }
        break;
      }

      // A read model's field the caller asks with (keyed by its name, matched loosely): { field }
      case EventTypes.FieldMarkedQuery:
        if (state.elements[event.data.elementId]) (state.elements[event.data.elementId].queryFields ||= {})[fieldKey(event.data.field)] = { field: event.data.field };
        break;

      case EventTypes.FieldQueryCleared:
        if (state.elements[event.data.elementId]?.queryFields) {
          delete state.elements[event.data.elementId].queryFields[fieldKey(event.data.field)];
          if (!Object.keys(state.elements[event.data.elementId].queryFields).length) delete state.elements[event.data.elementId].queryFields;
        }
        break;

      // A command's field that comes from an earlier event (keyed by its name, matched loosely): { field }
      case EventTypes.FieldMarkedEarlier:
        if (state.elements[event.data.elementId]) (state.elements[event.data.elementId].earlierFields ||= {})[fieldKey(event.data.field)] = { field: event.data.field };
        break;

      case EventTypes.FieldEarlierCleared:
        if (state.elements[event.data.elementId]?.earlierFields) {
          delete state.elements[event.data.elementId].earlierFields[fieldKey(event.data.field)];
          if (!Object.keys(state.elements[event.data.elementId].earlierFields).length) delete state.elements[event.data.elementId].earlierFields;
        }
        break;

      case EventTypes.PropertyRemoved:
        if (state.elements[event.data.elementId]) {
          state.elements[event.data.elementId].properties = 
            state.elements[event.data.elementId].properties.filter(
              p => p.id !== event.data.propertyId
            );
        }
        break;
        
      case 'ElementRenamed':
        if (state.elements[event.data.elementId]) {
          state.elements[event.data.elementId].name = event.data.name;
        }
        break;
        
      case EventTypes.ProducerSet:
      case EventTypes.ConsumerAdded:
      case EventTypes.TriggerSet:
      case EventTypes.ProcessorOutputSet:
      case EventTypes.InputScreenSet:
      case EventTypes.DisplayScreenSet:
        state.connections.push({
          from: event.data.fromId,
          to: event.data.toId,
          relation: event.data.relation
        });
        break;
        
      case EventTypes.SliceCreated:
        state.slices[event.data.sliceId] = {
          id: event.data.sliceId,
          type: event.data.sliceType,
          elements: [],
          name: event.data.name || null,
          complete: true,
          created: true,
          actor: event.data.actor || 'screen',   // who drives the top lane: a screen or a processor
          pairWith: event.data.pairWith || null, // automation: the SV/SC slice on the other side of the processor
          chapterId: event.data.chapterId || null,
          waived: null                           // { reason } once its scenarios are waived
        };
        state.sliceOrder.push(event.data.sliceId);
        break;

      case EventTypes.SliceMoved: {
        const from = state.sliceOrder.indexOf(event.data.sliceId);
        if (from >= 0) {
          state.sliceOrder.splice(from, 1);
          const to = Math.max(0, Math.min(event.data.toIndex, state.sliceOrder.length));
          state.sliceOrder.splice(to, 0, event.data.sliceId);
        }
        break;
      }

      case EventTypes.CommentAdded: {
        const d = event.data;
        state.comments[d.commentId] = { id: d.commentId, sliceId: d.sliceId || null, scenarioId: d.scenarioId || null, part: d.part || null, threadId: d.threadId || null,
          text: d.text, nickname: d.nickname, deviceId: d.deviceId, at: d.at || event.timestamp, resolved: false, resolvedBy: null, deleted: false };
        // A reply to a resolved thread opens it again
        if (d.reopens && state.comments[d.reopens]) Object.assign(state.comments[d.reopens], { resolved: false, resolvedBy: null });
        break;
      }

      case EventTypes.ScenarioTested: {
        const d = event.data;
        ((state.verdicts[d.edition ?? 0] ||= {})[d.scenarioId] ||= {})[d.testedBy || ''] = { verdict: d.verdict, note: d.note || null, testedBy: d.testedBy, at: d.at || event.timestamp, sliceId: d.sliceId };
        break;
      }

      case EventTypes.EditionPublished:
        state.verdictShapes[event.data.edition ?? 0] = Object.fromEntries(liveScenarios(state).map(s => [s.id, scenarioShape(s, state)]));
        break;

      case EventTypes.CommentResolved:
        if (state.comments[event.data.commentId]) Object.assign(state.comments[event.data.commentId], { resolved: true, resolvedBy: event.data.resolvedBy || null });
        break;

      case EventTypes.CommentDeleted:
        if (state.comments[event.data.commentId]) state.comments[event.data.commentId].deleted = true;
        break;

      case EventTypes.ModelNamed:
        state.modelName = event.data.name;
        break;

      case EventTypes.ModelDescribed:
        state.modelDescription = event.data.description || null;
        break;

      case EventTypes.BookPrefaceWritten:
        state.preface = event.data.preface || null;
        break;

      case EventTypes.BookTagged:
        state.tags = Array.isArray(event.data.tags) ? event.data.tags : [];
        break;

      case EventTypes.ChapterCreated:
        state.chapters[event.data.chapterId] = { id: event.data.chapterId, name: event.data.name, ...(event.data.parked ? { parked: true } : {}) };
        state.chapterOrder.push(event.data.chapterId);
        break;

      case EventTypes.FlowCreated:
        state.flows[event.data.flowId] = { id: event.data.flowId, chapterId: event.data.chapterId, name: event.data.name };
        break;

      case EventTypes.FlowRenamed:
        if (state.flows[event.data.flowId]) state.flows[event.data.flowId].name = event.data.name;
        break;

      case EventTypes.FlowDeleted:
        delete state.flows[event.data.flowId];
        // Its slices go back to the chapter's main line
        Object.values(state.slices).forEach(s => { if (s.flowId === event.data.flowId) s.flowId = null; });
        Object.values(state.elements).forEach(e => { if (e.flowId === event.data.flowId) e.flowId = null; });
        break;

      case EventTypes.ElementFlowSet:
        if (state.elements[event.data.elementId]) state.elements[event.data.elementId].flowId = event.data.flowId || null;
        break;

      case EventTypes.SliceFlowSet:
        if (state.slices[event.data.sliceId]) state.slices[event.data.sliceId].flowId = event.data.flowId || null;
        break;

      case EventTypes.ChapterRenamed:
        if (state.chapters[event.data.chapterId]) state.chapters[event.data.chapterId].name = event.data.name;
        break;

      case EventTypes.ChapterMoved: chapterMoved(state, event.data); break;   // old books

      case EventTypes.ChaptersArranged: chaptersArranged(state, event.data); break;
      case EventTypes.PadNoteAdded: case EventTypes.PadNoteMoved: case EventTypes.PadNoteEdited: case EventTypes.PadNoteRecoloured: case EventTypes.PadNoteRemoved: case EventTypes.PadNoteLinked: case EventTypes.PadNoteUnlinked: case EventTypes.PadNoteResized:
      case EventTypes.PadFrameAdded: case EventTypes.PadFrameChanged: case EventTypes.PadFrameRemoved: case EventTypes.PadFrameConverted:
      case EventTypes.PadFrameShelved: case EventTypes.PadFrameUnshelved: case EventTypes.PadStripFolded: case EventTypes.PadStripUnfolded:
        padFold(state, event); break;

      case EventTypes.PartStarted: partStarted(state, event.data); break;
      case EventTypes.PartRenamed: partRenamed(state, event.data); break;
      case EventTypes.PartRemoved: partRemoved(state, event.data); break;

      case EventTypes.ChapterDeleted:
        chapterRemoved(state, event.data.chapterId);
        delete state.chapters[event.data.chapterId];
        state.chapterOrder = state.chapterOrder.filter(id => id !== event.data.chapterId);
        // Its slices stay in the model, just without a chapter
        Object.values(state.slices).forEach(s => {
          if (s.chapterId === event.data.chapterId) s.chapterId = null;
        });
        break;

      // Two existing slices become an automation's halves (a read view beside its change)
      case EventTypes.SlicesPaired: {
        const a = state.slices[event.data.sliceId], b = state.slices[event.data.pairWith];
        if (a && b) { a.pairWith = b.id; b.pairWith = a.id; }
        break;
      }
      case EventTypes.SlicesUnpaired: {
        const a = state.slices[event.data.sliceId], b = a && state.slices[a.pairWith];
        if (a) a.pairWith = null;
        if (b) b.pairWith = null;
        break;
      }
      case EventTypes.SliceActorSet:
        if (state.slices[event.data.sliceId]) state.slices[event.data.sliceId].actor = event.data.actor;
        break;

      case EventTypes.SliceChapterSet:
        if (state.slices[event.data.sliceId]) {
          state.slices[event.data.sliceId].chapterId =
            state.chapters[event.data.chapterId] ? event.data.chapterId : null;
        }
        break;

      case EventTypes.SliceInferred:
        if (!state.sliceOrder.includes(event.data.sliceId)) state.sliceOrder.push(event.data.sliceId);
        state.slices[event.data.sliceId] = {
          id: event.data.sliceId,
          type: event.data.sliceType,
          elements: sortSliceElements(event.data.elements, state),
          name: null,
          complete: event.data.complete
        };
        if (!event.data.complete || !state.slices[event.data.sliceId].name) {
          state.pendingSlice = event.data.sliceId;
        }
        break;
        
      // What a slice is about, in a sentence or two (shown behind its ⓘ)
      case EventTypes.SliceDescribed:
        if (state.slices[event.data.sliceId]) state.slices[event.data.sliceId].description = event.data.description || '';
        break;

      case EventTypes.SliceNamed:
        if (state.slices[event.data.sliceId]) {
          state.slices[event.data.sliceId].name = event.data.name;
          if (state.pendingSlice === event.data.sliceId) {
            state.pendingSlice = null;
          }
        }
        break;
      
      case EventTypes.SliceElementAdded:
      case 'SliceElementAdded':
        if (state.slices[event.data.sliceId]) {
          const slice = state.slices[event.data.sliceId];
          if (slice.elements.includes(event.data.elementId)) break;
          everSliced.add(event.data.elementId);
          slice.elements.push(event.data.elementId);
          slice.elements = sortSliceElements(slice.elements, state);
        }
        break;
        
      case EventTypes.SliceElementRemoved:
        if (state.slices[event.data.sliceId]) {
          const slice = state.slices[event.data.sliceId];
          slice.elements = slice.elements.filter(id => id !== event.data.elementId);
          // Taking out its last processor makes an automation's view or change an
          // ordinary one again (a screen on top), rather than an empty automation
          if (slice.actor === 'processor' && state.elements[event.data.elementId]?.type === 'processor' &&
              !slice.elements.some(id => state.elements[id]?.type === 'processor')) {
            slice.actor = null;
          }
        }
        break;

      case EventTypes.SliceDeleted:
        delete state.slices[event.data.sliceId];
        state.sliceOrder = state.sliceOrder.filter(id => id !== event.data.sliceId);
        break;
      
      // Explicitly refined (planning); any edit to the slice clears it (above); taking it back by hand records SliceRefinedCleared.
      // Older models said ready for refined.
      case EventTypes.SliceMarkedRefined:
      case EventTypes.SliceMarkedReady:
        if (state.slices[event.data.sliceId]) state.slices[event.data.sliceId].refined = true;
        break;

      case EventTypes.SliceRefinedCleared:
      case EventTypes.SliceReadyCleared:
        if (state.slices[event.data.sliceId]) state.slices[event.data.sliceId].refined = false;
        break;

      // Nothing to test here: refined without scenarios, no spec expected
      case EventTypes.ScenariosWaived:
        if (state.slices[event.data.sliceId]) state.slices[event.data.sliceId].waived = { reason: event.data.reason || '' };
        break;

      case EventTypes.ScenarioWaiverLifted:
        if (state.slices[event.data.sliceId]) state.slices[event.data.sliceId].waived = null;
        break;

      // Done: confirmed against a model built from the tests, at its commit
      case EventTypes.SliceMarkedBuilt:
        if (state.slices[event.data.sliceId]) Object.assign(state.slices[event.data.sliceId], { built: true, builtCommit: event.data.commit || null, builtEdition: event.data.edition ?? null, builtByWord: !!event.data.byOwnersWord });
        if (state.slices[event.data.sliceId]) delete state.slices[event.data.sliceId].changedSinceBuilt; // feature: slice-stage
        break;

      // Compare: a possible rename answered, against the other shelf
      case EventTypes.SlicesMatched:
      case EventTypes.SlicesKeptApart:
        state.sliceDecisions = [...(state.sliceDecisions || []), { sliceId: event.data.sliceId, otherShelf: event.data.otherShelf,
          otherSliceName: event.data.otherSliceName, same: event.type === EventTypes.SlicesMatched }];
        break;

      case EventTypes.BuildFollowed:
        state.follow = { app: event.data.app, followedBy: event.data.followedBy || null };
        break;
      case EventTypes.BuildUnfollowed:
        state.follow = null;
        break;
      case EventTypes.PlanStartedFromBuild:
        state.shipped = { app: event.data.app, edition: event.data.edition ?? null, commit: event.data.commit || null, defaultChapterId: event.data.defaultChapterId || null,
          slices: Object.fromEntries((event.data.slices || []).map(id => [id, true])) };
        break;
      case EventTypes.RetireEvidenceNoted:
        for (const e of event.data.entries || []) {
          const notes = ((state.retireEvidence ||= {})[e.sliceId] ||= []);
          if (e.text && !notes.some(n => n.text === e.text)) notes.push({ text: e.text, by: event.data.by || null });
        }
        break;
      case EventTypes.PlanRejected: // feature: reject-plan
        state.rejected = { reason: event.data.reason || '', by: event.data.rejectedBy || null, at: event.timestamp || null }; // feature: reject-plan
        if (state.press?.stage === 'press') state.press = null;   // a plan at the press leaves it // feature: reject-plan
        break; // feature: reject-plan
      case EventTypes.PlanReopened: // feature: reject-plan
        state.rejected = null; // feature: reject-plan
        if (state.retired?.byOwnersWord) state.retired = null; // retired by an agent on her word: reopened
        break; // feature: reject-plan
      case EventTypes.PlanRetired:
        state.retired = { app: event.data.app || null, edition: event.data.edition ?? null, retiredAt: event.data.retiredAt || event.timestamp || null,
          ...(event.data.byOwner ? { byOwner: true, unconfirmed: event.data.unconfirmed || [] } : {}),
          ...(event.data.byOwnersWord ? { byOwnersWord: event.data.byOwnersWord } : {}) };
        break;

      case EventTypes.StructureApproved:
        state.structure = { approved: true, by: event.data.approvedBy || null, at: event.timestamp || null, changed: false };
        break;

      case EventTypes.ParagraphWritten:
        (state.paragraphs ||= {})[event.data.paragraphId] = { id: event.data.paragraphId, sliceId: event.data.sliceId, text: event.data.text, by: event.data.by || null, at: event.timestamp || null };
        break;

      case EventTypes.BookKindChosen:
        if (event.data.kind === 'fact' || event.data.kind === 'literature') state.bookKind = event.data.kind;
        break;

      case EventTypes.SentenceAdded:
        (state.sentences ||= {})[event.data.sentenceId] = { id: event.data.sentenceId, sliceId: event.data.sliceId, text: event.data.text, by: event.data.by || null, at: event.timestamp || null };
        break;

      case EventTypes.DraftImported:
        state.author = event.data.author || null;
        break;

      case EventTypes.GapAdded:
        if (event.data.gapId) break; // feature: fact-gaps (a fact book's gap: the feature's projection keeps it)
        if (state.slices[event.data.sliceId]) state.slices[event.data.sliceId].gap = { question: event.data.question, by: event.data.by || null, filled: false };
        break;

      case EventTypes.GapFilled:
        if (event.data.gapId) break; // feature: fact-gaps
        if (state.slices[event.data.sliceId]?.gap) state.slices[event.data.sliceId].gap.filled = true;
        (event.data.sentences || []).forEach(x => {
          (state.sentences ||= {})[x.sentenceId] = { id: x.sentenceId, sliceId: event.data.sliceId, text: x.text, by: event.data.by || null, at: event.timestamp || null };
        });
        break;

      case EventTypes.EditSuggested:
        (state.suggestions ||= {})[event.data.suggestionId] = { id: event.data.suggestionId, n: event.data.n, sliceId: event.data.sliceId, sentenceId: event.data.sentenceId,
          find: event.data.find, replace: event.data.replace || '', why: event.data.why || '', by: event.data.by || null, status: 'open' };
        break;

      case EventTypes.SuggestionsAccepted:
        (event.data.edits || []).forEach(x => { if (state.sentences?.[x.sentenceId]) state.sentences[x.sentenceId].text = x.text; });
        (event.data.accepted || []).forEach(id => { if (state.suggestions?.[id]) state.suggestions[id].status = 'accepted'; });
        (event.data.skipped || []).forEach(id => { if (state.suggestions?.[id]) state.suggestions[id].status = 'skipped'; });
        break;

      // Where a parked paragraph came from, to put it back (the Parked chapter itself says it is parked)
      case EventTypes.PointParked:
        if (state.slices[event.data.sliceId]) state.slices[event.data.sliceId].parkedFrom = { chapterId: event.data.from || null, afterSliceId: event.data.after || null };
        break;

      case EventTypes.PointUnparked:
        if (state.slices[event.data.sliceId]) state.slices[event.data.sliceId].parkedFrom = null;
        break;

      case EventTypes.RequirementSet:
        if (event.data.text) (state.requirements ||= {})[event.data.chapterId] = event.data.text;
        else if (state.requirements) delete state.requirements[event.data.chapterId];
        break;

      // A vote counts while voting is open when it comes in (a reviewer's can arrive late): once per reader per chapter
      case EventTypes.VoteCast: {
        const v = state.voting || {};
        if (v.closed || (v.until && event.timestamp && event.timestamp > v.until)) break;
        const on = ((state.votes ||= {})[event.data.chapterId] ||= {});
        if (!on[event.data.voterId]) on[event.data.voterId] = { nickname: event.data.nickname || '', why: event.data.why || '', at: event.timestamp || null };
        break;
      }

      case EventTypes.VoteWithdrawn:
        if (!state.voting?.closed && state.votes?.[event.data.chapterId]) delete state.votes[event.data.chapterId][event.data.voterId];
        break;

      case EventTypes.VotingOpened:
        state.voting = { closed: false, until: event.data.until || null };
        break;

      case EventTypes.VotingClosed:
        state.voting = { closed: true, until: null };
        break;

      case EventTypes.ParagraphEdited:
        if (state.paragraphs?.[event.data.paragraphId]) Object.assign(state.paragraphs[event.data.paragraphId], { text: event.data.text, edited: true });
        break;

      case EventTypes.ParagraphDeleted:
        if (state.paragraphs) delete state.paragraphs[event.data.paragraphId];
        break;

      case EventTypes.PlanSentToPress:
        state.press = { stage: 'press', app: event.data.app || null, slices: event.data.slices || [], sentBy: event.data.sentBy || null,
          at: event.timestamp || null, builder: null, fromCommit: null, build: null, back: null };
        break;

      case EventTypes.PressStopped:
        state.press = null;
        break;

      case EventTypes.PlanCheckedOutForBuild:
        if (state.press) Object.assign(state.press, { stage: 'building', builder: event.data.builder || null, fromCommit: event.data.fromCommit || null, since: event.timestamp || null });
        break;

      case EventTypes.BuildAttached:
        if (state.press) state.press.build = { ...event.data };
        break;

      case EventTypes.PlanCheckedInWithBuild:
        if (state.press) Object.assign(state.press, { stage: 'built', back: { ...event.data } });
        break;

      case EventTypes.SliceProgressReported: {
        const d = event.data;
        const entry = { step: d.step, note: d.note || null, pr: d.pr || null, tests: d.tests || null, by: d.by || null, at: d.at || event.timestamp || null };
        const was = state.progress[d.sliceId];
        state.progress[d.sliceId] = { ...entry, history: [...(was?.history || []), entry] };
        break;
      }

      case EventTypes.SpecsGenerated:
      case EventTypes.SpecsRegenerated:
        (event.data.slices || []).forEach(id => { (state.specs ||= {})[id] = { app: event.data.app || null, at: event.timestamp || null }; });
        // The spec file each slice was generated into: what pairs the plan with the built code exactly
        (event.data.specs || []).forEach(x => { if (x?.sliceId && x.file) Object.assign((state.specs ||= {})[x.sliceId] ||= { app: event.data.app || null, at: event.timestamp || null }, { file: x.file, language: x.language || null }); });
        break;

      case EventTypes.SliceBuiltCleared:
        if (state.slices[event.data.sliceId]?.built) state.slices[event.data.sliceId].changedSinceBuilt = true; // feature: slice-stage
        if (state.slices[event.data.sliceId]) Object.assign(state.slices[event.data.sliceId], { built: false, builtCommit: null, builtEdition: null });
        break;

      case EventTypes.SliceCompleted:
      case 'SliceCompleted':
        if (state.slices[event.data.sliceId]) {
          state.slices[event.data.sliceId].complete = true;
        }
        break;
        
      // Scenario events
      case EventTypes.ModelSourceSet:
        state.modelSource = { repo: event.data.repo || null, commit: event.data.commit || null,
          createdAt: event.data.createdAt || null, build: event.data.build || null, ...(event.data.description ? { description: event.data.description } : {}) };
        break;

      case EventTypes.ScenarioMustHaveSet:
        if (state.scenarios[event.data.scenarioId]) state.scenarios[event.data.scenarioId].mustHave = !!event.data.mustHave;
        break;

      case EventTypes.ScenarioMoved:
        if (state.scenarios[event.data.scenarioId]) state.scenarios[event.data.scenarioId].sliceId = event.data.sliceId;
        break;

      case EventTypes.ScenarioRenamed:
        if (state.scenarios[event.data.scenarioId]) state.scenarios[event.data.scenarioId].name = event.data.name;
        break;

      case EventTypes.ScenarioAdded:
        state.scenarios[event.data.scenarioId] = {
          id: event.data.scenarioId,
          sliceId: event.data.sliceId,
          name: event.data.name,
          type: event.data.scenarioType,
          source: event.data.source || null,   // where its test is: { file, line }
          pending: event.data.pending || null, // a generated spec not built yet: 'not passing yet' | 'passing'
          given: [],
          when: null,
          then: null,
          ...(event.data.draft ? { draft: true } : {}) // feature: field-examples
        };
        break;
        
      case EventTypes.ScenarioDeleted:
        if (state.scenarios[event.data.scenarioId]?.draft && !event.data.withdrawn) (state.slices[state.scenarios[event.data.scenarioId].sliceId] || {}).draftDeclined = true; // feature: field-examples
        delete state.scenarios[event.data.scenarioId];
        break;
        
      case EventTypes.GivenSet:
        if (state.scenarios[event.data.scenarioId]) {
          state.scenarios[event.data.scenarioId].given = event.data.events;
        }
        break;
        
      case EventTypes.WhenSet:
        if (state.scenarios[event.data.scenarioId]) {
          state.scenarios[event.data.scenarioId].when = {
            commandId: event.data.commandId,
            values: event.data.values
          };
        }
        break;
        
      // A view scenario's query sits in its When, where a change's command does: { query: 'free text' }
      case EventTypes.ScenarioQuerySet:
        if (state.scenarios[event.data.scenarioId]) {
          state.scenarios[event.data.scenarioId].when = event.data.text?.trim() ? { query: event.data.text.trim() } : null;
        }
        break;

      case EventTypes.ThenEventSet:
        if (state.scenarios[event.data.scenarioId]) {
          state.scenarios[event.data.scenarioId].then = {
            type: 'event',
            eventId: event.data.eventId,
            values: event.data.values
          };
        }
        break;
        
      case EventTypes.ThenRejectionSet:
        if (state.scenarios[event.data.scenarioId]) {
          state.scenarios[event.data.scenarioId].then = {
            type: 'rejection',
            reason: event.data.reason
          };
        }
        break;
        
      case EventTypes.ThenNothingSet:
        if (state.scenarios[event.data.scenarioId]) {
          state.scenarios[event.data.scenarioId].then = {
            type: 'nothing',
            reason: event.data.reason
          };
        }
        break;

      case EventTypes.ThenReadModelSet:
        if (state.scenarios[event.data.scenarioId]) {
          state.scenarios[event.data.scenarioId].then = {
            type: 'readModel',
            readModelId: event.data.readModelId,
            values: event.data.values,
            ...(event.data.rows ? { rows: event.data.rows } : {})
          };
        }
        break;
    }
    projectDraftMark(state, event); // feature: field-examples
    projectPages(state, event); // feature: pages
    projectComponentSnapshots(state, event); // feature: component-snapshots
    projectCloneSlice(state, event); // feature: clone-slice
    projectStoredElsewhere(state, event); // feature: stored-elsewhere
    projectScreenSelect(state, event); // feature: screen-select
    projectScreenPictures(state, event); // feature: screen-pictures
    projectWorkItemLinks(state, event); // feature: work-item-links
    projectFactGaps(state, event); // feature: fact-gaps
    projectChapterContext(state, event); // feature: chapter-context
    projectStickyDescriptions(state, event); // feature: sticky-descriptions
  }

  // A sticky whose slices were all deleted stays in the book but sits in no slice: its links are not drawn,
  // listed or counted anywhere (a processor's reads, triggers), so no arrow shows from or to it
  const sliced = new Set(Object.values(state.slices).flatMap(s => s.elements));
  everSliced.forEach(id => { if (state.elements[id] && !sliced.has(id)) state.elements[id].orphaned = true; });

  // Auto-infer AU slices for processors from older models: connected, but never
  // placed in a slice
  Object.values(state.elements)
    .filter(el => el.type === 'processor' && !everSliced.has(el.id))
    .forEach(processor => {
      const triggerConn = state.connections.find(c => c.to === processor.id && c.relation === 'trigger');
      const invokesConn = state.connections.find(c => c.from === processor.id && c.relation === 'invokes');
      if (!triggerConn && !invokesConn) return;

      // Just the automation itself: trigger event → processor → command
      // (the feed's AU card finds the surrounding SV/SC slices via connections)
      const elements = [triggerConn?.from, processor.id, invokesConn?.to].filter(Boolean);

      const syntheticSliceId = 'au_inferred_' + processor.id;
      state.slices[syntheticSliceId] = {
        id: syntheticSliceId,
        type: 'AU',
        elements,
        name: processor.name + ' (auto)',
        complete: !!(triggerConn && invokesConn)
      };
    });

  // Properties read A to Z everywhere: cards, pictures, sheets, scenarios
  Object.values(state.elements).forEach(el => { if (el.properties?.length > 1) el.properties.sort(byName); });

  state.edition = editionOf(eventStream);

  // What the book reads as: the kind she chose, else by a rule (no migration): points that already
  // have paragraphs (an article outline in its second round) read as literature, the rest as fact books
  state.kind = state.bookKind || (Object.keys(state.paragraphs || {}).length ? 'literature' : 'fact');
  return state;
}

// Slices in board order (left to right); inferred AU slices that were never
// placed explicitly trail at the end
// A slice's number, S1, S2… in board order: the same numbers the agents' outline uses, so she can
// say "S3" to an agent and both mean the same slice (one count per projected state)
const refsCache = new WeakMap();
export function sliceRef(state, sliceId) {
  if (!refsCache.has(state)) refsCache.set(state, new Map(getOrderedSlices(state).map((s, i) => [s.id, `S${i + 1}`])));
  return refsCache.get(state).get(sliceId) || null;
}

// A slice's stable ref, #xxxxx: the last five characters of its id. The agents' outline prints it beside the S-number, and
// "Copy for an agent" writes the same, so the ref she pastes finds the slice even after the numbering moves.
export const sliceShortRef = sliceId => `#${String(sliceId).slice(-5).toLowerCase()}`;

export function getOrderedSlices(state = null) {
  return getBoardGroups(state).flatMap(g => g.slices);
}

// Board layout: slices without a chapter first (no header), then each chapter in
// order with its slices — empty chapters included so they can receive slices
// What to call a slice: its own name, else what it's about (a state change's
// command, a state view's read model), else its first element
export function sliceTitle(slice, state) {
  if (slice?.name) return slice.name;
  const els = (slice?.elements || []).map(id => state.elements[id]).filter(Boolean);
  const key = els.find(e => e.type === (slice?.type === 'SV' ? 'readModel' : 'command')) || els.find(e => e.type !== 'screen') || els[0];
  return key?.name || 'Untitled slice';
}

// The flow a slice is in (null: the chapter's main line, shown in every flow)
export function sliceFlow(slice, state) {
  const flow = slice?.flowId && state.flows?.[slice.flowId];
  return flow && flow.chapterId === slice.chapterId ? flow : null;
}

// An outcome event's flow, as seen in a slice (only flows of that slice's chapter count)
// In a flow's own slices every outcome shows, so this only applies on the main line.
// flowId 'main': the happy case, hidden while a flow is shown.
export const MAIN_OUTCOME = { id: 'main', name: 'Main line' };
export function elementFlow(el, slice, state) {
  if (!el?.flowId || !slice?.chapterId || sliceFlow(slice, state)) return null;
  if (el.flowId === 'main') return Object.values(state.flows || {}).some(f => f.chapterId === slice.chapterId) ? MAIN_OUTCOME : null;
  const flow = state.flows?.[el.flowId];
  return flow && flow.chapterId === slice.chapterId ? flow : null;
}

// A chapter's flows, in the order they were made
export function chapterFlows(chapterId, state) {
  return Object.values(state.flows || {}).filter(f => f.chapterId === chapterId);
}

export function getBoardGroups(state = null) {
  state = state || projectState();
  const ordered = state.sliceOrder.map(id => state.slices[id]).filter(Boolean);
  const inOrder = new Set(state.sliceOrder);
  const rest = Object.values(state.slices).filter(s => !inOrder.has(s.id));
  const all = [...ordered, ...rest];

  // each chapter's slices in one pass (a build book has hundreds of chapters: filtering all the slices for each was quadratic)
  const byChapter = new Map();
  for (const s of all) { const a = byChapter.get(s.chapterId || null); if (a) a.push(s); else byChapter.set(s.chapterId || null, [s]); }
  const groups = [];
  const loose = byChapter.get(null) || [];
  if (loose.length || !state.chapterOrder.length) groups.push({ chapter: null, slices: loose });
  state.chapterOrder.forEach(id => {
    groups.push({ chapter: state.chapters[id], slices: byChapter.get(id) || [] });
  });
  return groups;
}

// The outline read model: chapters (null: not in a chapter) with their slices, which
// of them are refined (and built), and "N of M refined". Automations inferred from older models are left out.
export const refinedLabel = (refined, total) => `${refined} of ${total} refined`;
export function getOutline(state = null) {
  state = state || projectState();
  return getBoardGroups(state).map(g => {
    const slices = g.slices.filter(s => state.sliceOrder.includes(s.id))
      .map(s => ({ sliceId: s.id, title: sliceTitle(s, state), refined: !!s.refined, built: !!s.built }));
    const refined = slices.filter(s => s.refined).length;
    return { chapter: g.chapter?.name ?? null, refined, total: slices.length, label: refinedLabel(refined, slices.length), slices };
  }).filter(g => g.chapter !== null || g.total);
}

// A slice's scenarios' Givens, as one stack: each distinct event they start from, in the
// order they first appear, with how many of the slice's scenarios use it
export function givenEventsOf(sliceId, state = null) {
  state = state || projectState();
  const seen = new Map();
  getScenariosForSlice(sliceId, state).forEach(scn => {
    new Set((scn.given || []).map(g => g.elementId)).forEach(id => {
      const el = state.elements[id];
      if (!el) return;
      seen.set(id, { element: el, scenarios: (seen.get(id)?.scenarios || 0) + 1 });
    });
  });
  return [...seen.values()];
}

// SV: Spec Expectations — whether a spec is expected for a slice: not when its scenarios are waived
export function specExpectation(sliceId, state = null) {
  const waived = (state || projectState()).slices[sliceId]?.waived;
  return { specExpected: !waived, waivedReason: waived ? waived.reason : '' };
}

// A slice's own events that no scenario starts from yet (no Given uses them): what a view
// reads without a scenario to show for it. Once a Given uses one, it moves to the given stack.
export function eventsWithoutScenario(sliceId, state = null) {
  state = state || projectState();
  const slice = state.slices[sliceId];
  if (!slice) return [];
  const used = new Set(givenEventsOf(sliceId, state).map(g => g.element.id));
  return slice.elements.map(id => state.elements[id]).filter(el => el?.type === 'event' && !used.has(el.id));
}

// The events that update a to-do list, and whether each adds an item or ticks one off
export function getTodoUpdates(readModelId, state = null) {
  state = state || projectState();
  const seen = new Set();
  return state.connections
    .filter(c => c.to === readModelId && c.relation === 'consumer' && state.elements[c.from]?.type === 'event')
    .filter(c => !seen.has(c.from) && seen.add(c.from))
    .map(c => ({ event: state.elements[c.from], role: state.updateRoles[`${c.from}>${readModelId}`] || 'adds' }));
}

// Find slice containing an element
export function findSliceForElement(elementId, state = null) {
  state = state || projectState();
  return Object.values(state.slices).find(s => s.elements.includes(elementId));
}

// Find non-AU slice containing an element (source slice)
export function findSourceSlice(elementId, state = null) {
  state = state || projectState();
  return Object.values(state.slices).find(s => 
    s.type !== 'AU' && s.elements.includes(elementId)
  );
}

// Scenarios whose slice was deleted: they're kept, and can be moved onto another slice
export function getScenariosWithoutSlice(state = null) {
  state = state || projectState();
  return Object.values(state.scenarios).filter(s => !state.slices[s.sliceId] && !s.draft); // feature: field-examples
}

// The book's scenarios: those on a slice that is still in it. A removed slice's scenarios stay in state (Details lists them so they
// can be moved onto a slice) but are not part of the book: no count, list, proof or export includes them.
export function liveScenarios(state = null) {
  state = state || projectState();
  return Object.values(state.scenarios || {}).filter(s => state.slices?.[s.sliceId] && !s.draft); // feature: field-examples
}

// Get scenarios for a slice: the ones a person or an agent wrote (or confirmed). Drafts are not counted, exported or compared
export function getScenariosForSlice(sliceId, state = null) {
  state = state || projectState();
  return scenarioIndex(state).get(sliceId) || [];
}

export function getDraftScenarios(sliceId, state = null) { // feature: field-examples
  return Object.values((state || projectState()).scenarios).filter(s => s.draft && s.sliceId === sliceId); // feature: field-examples
} // feature: field-examples

// What a screen lists for a slice: its scenarios, then its draft to check
export function getScenariosShown(sliceId, state = null) { // feature: field-examples
  state = state || projectState(); // feature: field-examples
  return [...getScenariosForSlice(sliceId, state), ...getDraftScenarios(sliceId, state)]; // feature: field-examples
} // feature: field-examples

// The scenarios by slice, worked out once per state: a screen asks for every slice's, and filtering all the book's scenarios for
// each (thousands of each in a build book) was the board's biggest cost. A state is read, not added to, once it is projected.
const byIndexed = new WeakMap();
function scenarioIndex(state) {
  if (!state.scenarios) return new Map();
  let map = byIndexed.get(state.scenarios);
  if (!map) {
    map = new Map();
    for (const s of Object.values(state.scenarios)) { if (s.draft) continue; const a = map.get(s.sliceId); if (a) a.push(s); else map.set(s.sliceId, [s]); } // feature: field-examples (drafts left out)
    byIndexed.set(state.scenarios, map);
  }
  return map;
}

// SV: View Slice - SliceDetail read model
// Returns slice with full element objects including properties
export function getSliceDetail(sliceId, state = null) {
  state = state || projectState();
  const slice = state.slices[sliceId];
  if (!slice) return null;
  
  // Resolve element IDs to full element objects with properties
  const elements = slice.elements
    .map(id => state.elements[id])
    .filter(Boolean)
    .map(el => ({
      id: el.id,
      type: el.type,
      name: el.name,
      properties: el.properties || []
    }));
  
  return {
    sliceId: slice.id,
    name: slice.name,
    type: slice.type,
    complete: slice.complete,
    elements
  };
}
