// What a snapshot keeps of a book's projected state, and what it leaves out (and why).
// Every top-level key of projectState is in one of the two: tests/gwt/snapshot-roundtrip.test.mjs fails when a new key is in neither.

// Kept: the projected state, less what's worked out again on load. (Each element and slice carries its own marks with it:
// field mappings and their sources, set-by-system, generated, query fields, external, published, flow, refined, waived,
// built, parked marks, and what features add to them)
export const SNAPSHOT_KEYS = ['elements', 'slices', 'connections', 'scenarios', 'sliceOrder', 'chapters', 'chapterOrder',
  'parts', 'arranged', 'flows', 'modelName', 'modelDescription', 'preface', 'tags', 'updateRoles', 'modelSource', 'sliceDecisions', 'follow', 'shipped', 'pad',
  // A literature or article book's text, and what kind of book it is
  'bookKind', 'author', 'sentences', 'paragraphs', 'suggestions', 'requirements',
  // Only its draft number and latest build: published/edition/commit are that edition's own life (see snapshotEvents)
  'edition'];

SNAPSHOT_KEYS.push('outlineGoals'); // feature: outline-goals
SNAPSHOT_KEYS.push('pageOrder');    // feature: pages
SNAPSHOT_KEYS.push('screenshots');  // feature: screen-pictures
SNAPSHOT_KEYS.push('workLinks');    // feature: work-item-links
SNAPSHOT_KEYS.push('chapterContexts', 'externalContexts'); // feature: chapter-context

const WORKFLOW = "this device's press and build workflow: an exported copy starts clean, not sent to a press or checked out";
const PEOPLE = 'what readers said and did (names, devices): not the model, and not for a file that gets passed on';

// Left out, each with its reason
export const SNAPSHOT_LEFT_OUT = {
  retired: WORKFLOW,
  rejected: WORKFLOW, // feature: reject-plan
  specs: WORKFLOW,
  progress: WORKFLOW,
  press: WORKFLOW,
  structure: WORKFLOW + ' (round-one approval)',
  retireEvidence: WORKFLOW,
  votes: PEOPLE,
  voting: PEOPLE,
  comments: PEOPLE,
  verdicts: PEOPLE,
  verdictShapes: PEOPLE,
  kind: 'worked out again from bookKind and the paragraphs',
  componentSnapshots: "how a build's components looked at its edition: the build book's own, recorded by its posting (features/componentSnapshots)", // feature: component-snapshots
  pendingSlice: 'transient: a slice waiting for its name while it is being made'
};
