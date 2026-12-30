import { OutlineGoalsEvents } from '../features/outlineGoals/events.js'; // feature: outline-goals
import { StoredElsewhereEvents } from '../features/storedElsewhere/storedElsewhere.events.js'; // feature: stored-elsewhere
import { screenFieldLabel } from '../features/screenSelect/screenSelect.label.js'; // feature: screen-select
import { ScreenSelectEvents } from '../features/screenSelect/screenSelect.events.js'; // feature: screen-select
import { StickyDescriptionEvents } from '../features/stickyDescriptions/stickyDescriptions.events.js'; // feature: sticky-descriptions
import { ScreenPictureEvents } from '../features/screenPictures/screenPictures.events.js'; // feature: screen-pictures
import { WorkItemLinkEvents } from '../features/workItemLinks/workItemLinks.events.js'; // feature: work-item-links
import { ChapterContextEvents } from '../features/chapterContext/chapterContext.events.js'; // feature: chapter-context
import { storageLabel } from '../features/storedElsewhere/storedElsewhere.rules.js'; // feature: stored-elsewhere
// Event Types
export const EventTypes = {
  ...OutlineGoalsEvents, // feature: outline-goals
  ...StoredElsewhereEvents, // feature: stored-elsewhere
  ...ScreenSelectEvents, // feature: screen-select
  ...ScreenPictureEvents, // feature: screen-pictures
  ...WorkItemLinkEvents, // feature: work-item-links
  ...ChapterContextEvents, // feature: chapter-context
  ...StickyDescriptionEvents, // feature: sticky-descriptions
  // Element events
  ElementCreated: 'ElementCreated',
  ElementDeleted: 'ElementDeleted',
  ElementExternalSet: 'ElementExternalSet', // an event that comes from another system
  ElementTableSet: 'ElementTableSet',       // OLD: a legacy table { elementId, table }; read as stored elsewhere, kind "legacy table"
  ElementPublishedSet: 'ElementPublishedSet', // one of our events published to other systems (an integration event, a contract) { elementId, published, to? }
  ConnectionRemoved: 'ConnectionRemoved',
  ElementRenamed: 'ElementRenamed',
  ElementTodoSet: 'ElementTodoSet',
  ElementListSet: 'ElementListSet',   // a read model that is a list of rows   // a read model that's a saga's to-do list
  ScreenSketchSet: 'ScreenSketchSet', // a screen sticky's wireframe, as the Pad's screen note typed it ({ Read Model }, [ Input ], ( Button ): pad/padScreen.rules.js) { elementId, text }
  UpdateRoleSet: 'UpdateRoleSet',     // an event adds to a to-do list, or ticks an item off
  PropertyAdded: 'PropertyAdded',
  PropertyRemoved: 'PropertyRemoved',
  PropertyGeneratedSet: 'PropertyGeneratedSet', // made by the system, not carried from events
  FieldSetBySystem: 'FieldSetBySystem',         // a field that comes from nowhere in the model on purpose (an id, the clock, a computed value): not a gap { elementId, field, how }
  FieldSetBySystemCleared: 'FieldSetBySystemCleared', // taken back: it needs a source again { elementId, field }
  FieldMapped: 'FieldMapped',                   // a field comes from another sticky's field ("orderRef ← Order Placed.orderId"): it has a source { elementId, field, from: { elementId, field } }
  FieldMappingCleared: 'FieldMappingCleared',   // unmapped: it comes from nowhere again { elementId, field }
  FieldSourceAdded: 'FieldSourceAdded',         // one more source of a field (a field can come from several) { elementId, field, from: { elementId, field | null (the whole event) } }
  FieldSourceRemoved: 'FieldSourceRemoved',     // exactly that source taken away { elementId, field, from }
  FieldMarkedQuery: 'FieldMarkedQuery',         // a read model's field is a query parameter: the caller asks with it, so it needs no event source { elementId, field }
  FieldQueryCleared: 'FieldQueryCleared',       // no longer a query parameter { elementId, field }
  FieldMarkedEarlier: 'FieldMarkedEarlier',     // a command's field comes from an earlier event (^sauce): it is a question until something maps it { elementId, field }
  FieldEarlierCleared: 'FieldEarlierCleared',   // no longer marked as coming from an earlier event { elementId, field }

  
  // Connection events
  ProducerSet: 'ProducerSet',
  ConsumerAdded: 'ConsumerAdded',
  TriggerSet: 'TriggerSet',
  ProcessorOutputSet: 'ProcessorOutputSet',
  InputScreenSet: 'InputScreenSet',
  DisplayScreenSet: 'DisplayScreenSet',
  
  // Slice events
  SliceInferred: 'SliceInferred',
  SliceCreated: 'SliceCreated',
  SliceMoved: 'SliceMoved',
  SliceNamed: 'SliceNamed',
  SliceDescribed: 'SliceDescribed',
  SliceDeleted: 'SliceDeleted',
  SliceElementAdded: 'SliceElementAdded',
  SliceElementRemoved: 'SliceElementRemoved',
  SliceCompleted: 'SliceCompleted',
  SliceMarkedRefined: 'SliceMarkedRefined',   // explicitly refined (it has scenarios); any edit to it clears it
  SliceRefinedCleared: 'SliceRefinedCleared',
  SliceMarkedBuilt: 'SliceMarkedBuilt',       // done: confirmed against a model built from the tests { sliceId, commit }
  SliceBuiltCleared: 'SliceBuiltCleared',
  ScenariosWaived: 'ScenariosWaived',         // nothing to test here: it can be refined with no scenarios, and no spec is expected { sliceId, reason, waivedBy }
  ScenarioDraftConfirmed: 'ScenarioDraftConfirmed', // feature: field-examples ("Looks right" on a drafted scenario) { scenarioId }
  ScenarioWaiverLifted: 'ScenarioWaiverLifted', // it needs scenarios after all (by hand, or one was added) { sliceId, liftedBy, why }
  StructureApproved: 'StructureApproved',     // round one: the chapters and slices are right, as laid out { approvedBy, chapters, slices }
  ParagraphWritten: 'ParagraphWritten',       // round two for an article: a point's actual text { paragraphId, sliceId, text, by }
  ParagraphEdited: 'ParagraphEdited',         // { paragraphId, text }
  ParagraphDeleted: 'ParagraphDeleted',       // an agent takes back its own unedited paragraph { paragraphId, sliceId }
  BookKindChosen: 'BookKindChosen',           // when a book is made: fact (the model, today's Event Book) or literature (a story: paragraphs and sentences) { bookId, kind }
  DraftImported: 'DraftImported',             // her own text came in as a literature book (features/literature) { title, author, paragraphs, sentences }
  SentenceAdded: 'SentenceAdded',             // a literature point's sentence, where a scenario would sit { sentenceId, sliceId, text, by }
  GapAdded: 'GapAdded',                       // an empty point asked for, named by its question { sliceId, afterSliceId, question, by }
  GapFilled: 'GapFilled',                     // she wrote it: its text split into sentences { sliceId, by, text, sentences: [{ sentenceId, text }] }
  EditSuggested: 'EditSuggested',             // a numbered, smallest-possible change to one of her sentences { suggestionId, n, sliceId, sentenceId, find, replace, why, by }
  SuggestionsAccepted: 'SuggestionsAccepted', // some applied to the sentences, some skipped (closed, not lost) { sliceId, accepted: [suggestionId], skipped: [suggestionId], edits: [{ sentenceId, text }] }
  PointParked: 'PointParked',                 // a paragraph set aside in the Parked chapter; where it came from { sliceId, from, after }
  PointUnparked: 'PointUnparked',             // and brought back { sliceId }
  RequirementSet: 'RequirementSet',           // a literature chapter's requirement block (a door's challenge); '' takes it away { chapterId, text, by }
  VoteCast: 'VoteCast',                       // a reader 👍s a chapter: one per reader per chapter; a reviewer as their review's reviewerId { chapterId, voterId, nickname, why }
  VoteWithdrawn: 'VoteWithdrawn',             // and takes it back { chapterId, voterId }
  VotingOpened: 'VotingOpened',               // the owner opens (or reopens) voting, maybe until a time { by, until }
  VotingClosed: 'VotingClosed',               // the owner closes it; the tally stays { by }
  PlanSentToPress: 'PlanSentToPress',         // the owner's final go: its refined slices are to be built { app, slices: [sliceId], sentBy }
  PressStopped: 'PressStopped',               // taken back from the press before a builder took it {}
  PlanCheckedOutForBuild: 'PlanCheckedOutForBuild', // a builder took it { app, builder, fromCommit }
  BuildAttached: 'BuildAttached',             // the deploy's build edition, attached to the plan being built { app, edition, commit, build, scenarios, repo, workflow }
  PlanCheckedInWithBuild: 'PlanCheckedInWithBuild', // back with its build: built slices Done { edition, commit, done, missing }
  SliceProgressReported: 'SliceProgressReported', // a builder says where a slice is: started, red, green, pr or stuck { sliceId, step, note, pr: { number, url }, tests: { passing, total }, by, at } (features/buildProgress)
  SpecsGenerated: 'SpecsGenerated',          // refined slices written as pending specs in the app's repo { app, repo, language, slices: [sliceId], specs: [{ sliceId, file, language }] (the spec file each slice went into, repo-relative), files: [{ path, hash }] }
  SpecsRegenerated: 'SpecsRegenerated',       // the same, again after the slices changed: untouched files rewritten, hand-edited ones proposed
  SliceMarkedReady: 'SliceMarkedReady',       // older models: read as SliceMarkedRefined
  SliceReadyCleared: 'SliceReadyCleared',     // older models: read as SliceRefinedCleared
  EditionPublished: 'EditionPublished',       // the whole book, every slice done and a build compared: frozen { edition, commit }
  SlicesBuilt: 'SlicesBuilt',                 // a build book's log of one edition: the slices it added since the edition before { app, commit, build, edition, at, slices, baseline } (baseline: the app's first edition, not counted)
  NextDraftStarted: 'NextDraftStarted',       // a copy of a published book, to change { fromEdition, edition, draft, fromModel }
  BookReplacedFromImport: 'BookReplacedFromImport', // an import of the same book took its place; the snapshot before it holds the import, the history the old content { fileName, from, matchedBy }
  UsageImported: 'UsageImported',             // a build book gets an app's usage for a window (features/usage); the book stays published { app, at, since, days, total, counts, unmatched }
  BuildFollowed:'BuildFollowed',             // a plan follows an app's build book: its newest edition marks Done { app, followedBy }
  PlanRejected: 'PlanRejected',               // a plan turned down: it stays on the shelf with its reason, read only { reason, rejectedBy, wasAtPress } (features/rejectPlan) // feature: reject-plan
  PlanReopened: 'PlanReopened',               // a rejected plan is a plan again { reopenedBy } (features/rejectPlan) // feature: reject-plan
  PlanRetired: 'PlanRetired',                 // a plan whose every slice is built is put away: read only, on the Retired shelf { modelId, app, edition, retiredAt }
  BuildBookSuperseded: 'BuildBookSuperseded', // a build book replaced by newer ones (an app split in two): it goes to the Retired shelf, pointing to them { bookId, successors: [build book names], reason, by } (features/supersede) // feature: supersede
  RetireEvidenceNoted: 'RetireEvidenceNoted', // an agent's evidence that slices not matched in the built book are built (PR, store tests), kept for the owner's Retire anyway { entries: [{ sliceId, text }], by }
  PlanStartedFromBuild: 'PlanStartedFromBuild', // a plan started from an app's build: its slices are shipped (kept as shipped), and where new slices go { app, edition, commit, defaultChapterId, slices: [sliceId] }
  BuildUnfollowed: 'BuildUnfollowed',         // it stops; Done stays { app }
  CompareSettled: 'CompareSettled',           // a compare confirmed or rejected: the draft goes up { draft }
  SliceAdopted: 'SliceAdopted',               // compare: the built slice took the planned one's place { sliceId, commit }
  SliceKeptAsPlanned: 'SliceKeptAsPlanned',   // compare: a difference rejected, the slice stays ready { sliceId, commit }
  SlicesMatched: 'SlicesMatched',             // compare: this slice is the other shelf's slice of another name { sliceId, otherShelf, otherSliceName }
  SlicesKeptApart: 'SlicesKeptApart',         // compare: not that slice, don't suggest it again { sliceId, otherShelf, otherSliceName }
  
  // Scenario events
  ScenarioAdded: 'ScenarioAdded',
  ScenarioDeleted: 'ScenarioDeleted',
  ScenarioRenamed: 'ScenarioRenamed',
  ScenarioMoved: 'ScenarioMoved',
  ScenarioMustHaveSet: 'ScenarioMustHaveSet',
  ModelSourceSet: 'ModelSourceSet',       // the code it was built from: repo and commit (a test export) // an acceptance criterion (must have) or not (nice to have)       // onto another slice (e.g. one whose own slice was deleted)
  GivenSet: 'GivenSet',
  WhenSet: 'WhenSet',
  ScenarioQuerySet: 'ScenarioQuerySet',      // a view scenario's query: what the caller asks the view with, free text ('name starts with a', 'name = a*') { scenarioId, text }; '' takes it away
  ThenEventSet: 'ThenEventSet',
  ThenRejectionSet: 'ThenRejectionSet',
  ThenNothingSet: 'ThenNothingSet',          // accepted but nothing changes (an idempotent command): { scenarioId, reason }
  ThenReadModelSet: 'ThenReadModelSet',

  // Model events
  ModelNamed: 'ModelNamed',
  ModelDescribed: 'ModelDescribed',
  // The book's few short tags, the whole set each time
  BookTagged: 'BookTagged',
  // The book's preface: why it is being written, the first page the first time it is opened (its own text, not the description)
  BookPrefaceWritten: 'BookPrefaceWritten',
  // A whole model's state in one event, with no history (share links, Export without history)
  ModelSnapshot: 'ModelSnapshot',

  // Chapter events (named groups of slices, e.g. "MVP", "Additional features")
  ChapterCreated: 'ChapterCreated',
  ChapterRenamed: 'ChapterRenamed',
  ChapterMoved: 'ChapterMoved',               // one chapter to a place (old books; new moves record ChaptersArranged)
  ChaptersArranged: 'ChaptersArranged',       // the whole chapter order in one go, with where each part starts { order: [chapterId], parts?: [{ partId, firstChapter }], arrangedBy }
  PartStarted: 'PartStarted',                 // a part: a name over a run of chapters, from its first chapter to the next part { partId, name, firstChapter }
  PartRenamed: 'PartRenamed',                 // { partId, name }
  PartRemoved: 'PartRemoved',                 // its chapters stay and join the part before { partId }
  ChapterDeleted: 'ChapterDeleted',
  SliceChapterSet: 'SliceChapterSet',
  // Flows: named ways through a chapter (e.g. "Capture failed"); a slice is on
  // the chapter's main line (in every flow) or in one flow
  FlowCreated: 'FlowCreated',
  FlowRenamed: 'FlowRenamed',
  FlowDeleted: 'FlowDeleted',
  SliceFlowSet: 'SliceFlowSet',
  ElementFlowSet: 'ElementFlowSet', // an outcome event that belongs to a flow (e.g. Capture failed)
  SlicesPaired: 'SlicesPaired',
  SlicesUnpaired: 'SlicesUnpaired',   // an automation's two halves go their own ways again
  SliceActorSet: 'SliceActorSet',     // who drives a slice's top lane: 'screen' (a person) or 'processor'

  // The Pad: a free sketching canvas of plain sticky notes in the book (features/pad). Sketching is not modelling: none of these clears Refined
  PadNoteAdded: 'PadNoteAdded',               // a plain note, blue (command) | orange (event) | green (view): { noteId, x, y, colour, text }
  PadNoteMoved: 'PadNoteMoved',               // dropped somewhere else (one per note, on drop): { noteId, x, y }
  PadNoteResized: 'PadNoteResized',           // a chapter arrow's width: { noteId, w } (only arrows have one)
  PadNoteEdited: 'PadNoteEdited',             // { noteId, text }
  PadNoteRecoloured: 'PadNoteRecoloured',     // { noteId, colour }
  PadNoteRemoved: 'PadNoteRemoved',           // { noteId }; a linked note's original leaving hands over to its oldest copy
  PadNoteLinked: 'PadNoteLinked',             // a linked copy: another place for the same note, saying what the original says { noteId, linkOf, x, y }
  PadNoteUnlinked: 'PadNoteUnlinked',         // a copy becomes a note of its own, keeping the text { noteId }
  PadFrameAdded: 'PadFrameAdded',             // a dashed frame round a sketched slice: { frameId, x, y, w, h, name }; its notes are the ones whose middle is inside
  PadFrameChanged: 'PadFrameChanged',         // only what changed: { frameId, x?, y?, w?, h?, name? }
  PadFrameRemoved: 'PadFrameRemoved',         // its notes stay { frameId }
  PadFrameShelved: 'PadFrameShelved',         // a made frame goes on the shelf, so the Pad draws neither it nor its notes: { frameId, noteIds } (the notes in it then; they stay on the Pad, hidden)
  PadFrameUnshelved: 'PadFrameUnshelved',     // it is drawn again where it was { frameId }
  PadStripFolded: 'PadStripFolded',           // the example notes of a strip are folded into the scenario note made from it, so they are not drawn: { noteId (the scenario note), noteIds? (first time; later the same ones) }
  PadStripUnfolded: 'PadStripUnfolded',       // they are drawn again in their own places { noteId }
  PadFrameConverted: 'PadFrameConverted',     // Make chapter built it into the board: the notes stay as the sketch { frameId, chapterId, sliceId?, made? } (made: a snapshot of what it was made from, see pad/padMade.rules.js; Update chapter records it again)

  // Comments: talk about the model, not the model. Allowed on read-only and published
  // books, sent from any device, and they never clear Refined or Done.
  CommentAdded: 'CommentAdded',       // on a slice, or on one of its scenarios (part: given | when | then)
  CommentResolved: 'CommentResolved',
  CommentDeleted: 'CommentDeleted',
  // Verifying a shipped edition: a scenario tried in the app { scenarioId, sliceId, edition, verdict: works | fails, note, testedBy, at }
  ScenarioTested: 'ScenarioTested'
};

// Talk about the book, not changes to it (comments, and verdicts from verifying a shipped
// edition): what any device may add to a book it can read, read-only and published ones too
export const commentEventTypes = new Set(['CommentAdded', 'CommentResolved', 'CommentDeleted', 'ScenarioTested']);

// Element type icons
export const typeIcons = {
  event: '🟧',
  command: '🟦',
  readModel: '🟩',
  screen: '⏹️',
  processor: '⚙️'
};

// Label for an element, telling external events (from another system) and events stored elsewhere (a table, a config file…) apart
export function elementLabel(el) {
  if (el.type === 'readModel' && el.list) return 'Read model · list';
  if (el.type === 'event' && el.storage) return storageLabel(el.storage); // feature: stored-elsewhere
  if (el.type === 'event' && el.published && !el.external) return 'Integration event';
  return el.type === 'event' && el.external ? 'External event' : typeLabels[el.type];
}

// data-external / data-stored / data-published attributes: external events yellow, events stored elsewhere a shadowy brown,
// integration events (published to other systems) orange with a ↗ tab and a solid right border
export function externalAttr(el) {
  if (el.type !== 'event') return '';
  return `${el.external ? ' data-external="true"' : ''}${el.storage ? ' data-stored="true"' : ''}${el.published && !el.external ? ' data-published="true"' : ''}`;
}

// Element type labels
export const typeLabels = {
  event: 'Event',
  command: 'Command',
  readModel: 'Read Model',
  screen: 'Screen',
  processor: 'Processor'
};

// Connection labels
export const connectionLabels = {
  producer: 'produces',
  consumer: 'updates',
  trigger: 'triggers',
  invokes: 'invokes',
  input: 'triggered by',
  display: 'displayed on',
  produces: 'produces',
  updatedBy: 'updated by',
  triggers: 'triggers',
  displays: 'displays',
  context: 'uses context'
};

export const reverseConnectionLabels = {
  producer: 'produced by',
  consumer: 'updated by',
  trigger: 'triggered by',
  invokes: 'invoked by',
  produces: 'produced by',
  triggers: 'triggered by',
  displays: 'displayed by',
  input: 'triggers',
  display: 'displays',
  context: 'read by'
};

// A field's name for matching: case, [] and ? markers ignored ("Items[]" and "items", "why?" and "WHY" are one field)
export const fieldKey = name => String(name ?? '').toLowerCase().replace(/\[\s*\]|\?/g, '').trim();

// A property as written on cards and pictures: arrays get [] ("items[]")
export function propLabel(p) {
  if (p.type === 'image') return `${screenFieldLabel(p) || p.name} · image`; // feature: screen-select (an image URL field)
  if (screenFieldLabel(p)) return screenFieldLabel(p); // feature: screen-select
  return p.name + (p.type === 'array' ? '[]' : '') + (p.type === 'array' && p.items?.length ? `{${p.items.join(', ')}}` : '');
}

// "stuff[]{stuffId, name}" → { name: 'stuff[]', items: ['stuffId', 'name'] }: an
// array whose items have fields (one level only)
export function splitItemFields(text) {
  const m = String(text).trim().match(/^(.*?)\s*\{(.*)\}\s*$/);
  if (!m) return { text: String(text).trim(), items: null };
  return { text: m[1].trim(), items: m[2].split(',').map(s => s.trim()).filter(Boolean) };
}

export const propertyTypes = ['string', 'number', 'decimal', 'boolean', 'date', 'guid', 'array', 'object', 'image'];

// The other words people type for a type ("amount:int", "paid:bool"), any case. Someone who means the word quotes it ('kind: "text"')
const TYPE_ALIASES = { int: 'number', integer: 'number', float: 'number', double: 'number', long: 'number', text: 'string', str: 'string', bool: 'boolean', datetime: 'date', timestamp: 'date', uuid: 'guid', list: 'array' };

// The type a word says ("Int" → number), or null when it is no type word
export function typeWord(word) {
  const w = String(word ?? '').toLowerCase();
  return propertyTypes.includes(w) ? w : Object.hasOwn(TYPE_ALIASES, w) ? TYPE_ALIASES[w] : null;
}

// ---------- A field's example ("size: Large") ----------

const NUMBER_EXAMPLE = /^-?(0|[1-9]\d*)(\.\d+)?$/;
const DATE_EXAMPLE = /^\d{4}-\d{2}-\d{2}([T ]\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:?\d{2})?)?$/;

// The type an example says: 110 and 12.50 a number, true/false a boolean, 2027-05-01 (with a time or not) a date, else text ("007" is text)
export function exampleType(example) {
  const v = String(example ?? '').trim();
  return NUMBER_EXAMPLE.test(v) ? 'number' : /^(true|false)$/i.test(v) ? 'boolean' : DATE_EXAMPLE.test(v) ? 'date' : 'string';
}

// "Stockholm, Sweden" in quotes is the words inside them (and stays text)
function unquote(text) {
  const t = text.trim();
  const straight = t.match(/^"((?:[^"\\]|\\.)*)"$/s);
  if (straight) return { example: straight[1].replace(/\\(["\\])/g, '$1'), quoted: true };
  const curly = t.match(/^“([^“”]*)”$/s);
  return curly ? { example: curly[1], quoted: true } : { example: t, quoted: false };
}

// "size: Large" → { head: 'size', example: 'Large' }; "size:number" → { head: 'size', type: 'number' }; "price:decimal = 12.50" says both;
// "size" → { head: 'size' }. A word after the colon that is exactly a type is a type; anything else is an example (it may hold colons)
export function splitExample(entry) {
  const text = String(entry ?? '').trim();
  const m = text.match(/^([^:]*?)\s*:(.*)$/s);
  if (!m || !m[1].trim()) return { head: text };
  const head = m[1].trim(), rest = m[2].trim();
  if (!rest) return { head };
  if (typeWord(rest)) return { head, type: typeWord(rest) };
  const typed = rest.match(/^([a-z]+)\s*=\s*(.*)$/is);
  if (typed && typeWord(typed[1])) return { head, type: typeWord(typed[1]), ...unquote(typed[2]) };
  return { head, ...unquote(rest) };
}

// What goes after a field's name so it reads back the same: ": number", ": Large", ': "110"' (text that looks like a number), ": decimal = 12.50"
export function fieldSuffix(p) {
  const type = p.type || 'string';
  if (p.example === undefined || p.example === '' || type === 'array') return type === 'string' ? '' : `: ${type}`;
  const example = String(p.example);
  const unsafe = /[,;\n(){}\[\]"“”\\]|←|<-|^\s|\s$/.test(example) || !!typeWord(example) || /^[a-z]+\s*=/i.test(example);
  const bare = !unsafe && !(type === 'string' && exampleType(example) !== 'string');
  const written = bare ? example : `"${example.replace(/["\\]/g, '\\$&')}"`;
  return type === (bare ? exampleType(example) : 'string') ? `: ${written}` : `: ${type} = ${written}`;
}

// Split on commas, but not inside {…} (an array's item fields) or a quoted example ('city: "Stockholm, Sweden"')
export function splitEntries(text) {
  const out = [];
  let depth = 0, cur = '', quote = null;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quote) {
      cur += ch;
      if (ch === '\\') cur += text[++i] ?? ''; else if (ch === quote) quote = null;
      continue;
    }
    if ((ch === '"' || ch === '“') && /[:=]\s*$/.test(cur) && text.indexOf(ch === '“' ? '”' : '"', i + 1) > i) { quote = ch === '“' ? '”' : '"'; cur += ch; continue; }
    if (ch === '{') depth++;
    if (ch === '}') depth = Math.max(0, depth - 1);
    if (!depth && /[,;\n]/.test(ch)) { out.push(cur); cur = ''; } else cur += ch;
  }
  out.push(cur);
  return out.map(s => s.trim()).filter(Boolean);
}

// "orderId: o1, size:number, lines[]{sku, qty}" → [{name, type, items?, example?}]. The
// type is optional (an example says it, else defaultType); names in `have` (any case) are skipped.
// `known` (only when there is one): the skipped names that came with an example, for the field there already is.
// With defaultType null (keep the type there is) an example's type is `exampleType`, for a field that is new.
export function parsePropertyText(text, defaultType = 'string', have = []) {
  const seen = new Set(have.map(n => n.toLowerCase()));
  const parsed = [], known = [];
  let skipped = 0;
  splitEntries(text).forEach(typed => {
    // "?name": a query parameter (a read model's field the caller asks with)
    const query = /^\s*\?/.test(typed);
    // "^name": a command's field that comes from an earlier event (it is an open question until something maps it)
    const earlier = !query && /^\s*\^/.test(typed);
    const full = query ? typed.replace(/^\s*\?\s*/, '') : earlier ? typed.replace(/^\s*\^\s*/, '') : typed;
    // "stuff[]{stuffId, name}": an array whose items have these fields (braces in an example are the example's)
    const { text: entry, items } = /^[^:{]+:\s*["“{]/.test(full) ? { text: full.trim(), items: null } : splitItemFields(full);
    const said = splitExample(entry);
    let type = said.type || null;
    // "items[]" is an array called items
    const split = splitArrayName(said.head);
    const name = split.name;
    if (split.array || items) type = 'array';
    if (!name) return;
    const example = type === 'array' || !said.example ? undefined : said.example;   // a list has no example
    const inferred = example === undefined || type ? null : said.quoted ? 'string' : exampleType(example);
    if (seen.has(name.toLowerCase())) { skipped++; if (example !== undefined) known.push({ name, example }); return; }
    seen.add(name.toLowerCase());
    parsed.push({ name, type: type || (defaultType === 'string' && inferred) || defaultType, ...(items ? { items } : {}), ...(query ? { query: true } : {}), ...(earlier ? { earlier: true } : {}),
      ...(example !== undefined ? { example } : {}), ...(inferred && defaultType === null ? { exampleType: inferred } : {}) });
  });
  return { parsed, skipped, ...(known.length ? { known } : {}) };
}

// "items[]" typed as a name means an array called items
export function splitArrayName(name) {
  const m = String(name).trim().match(/^(.*?)\s*\[\s*\]$/);
  return m && m[1] ? { name: m[1], array: true } : { name: String(name).trim(), array: false };
}

// A to Z the way people read names: case doesn't matter, "item 2" before "item 10"
export const NAME_ORDER = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });
export function byName(a, b) {
  return NAME_ORDER.compare(String(a.name ?? ''), String(b.name ?? ''));
}
