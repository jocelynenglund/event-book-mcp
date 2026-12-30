// What an agent pays for on every session: the short form of each tool's description and its parameter notes.
// The tool definitions keep their long descriptions (the rules, examples and caveats). applyShortDocs() swaps in the
// short form for tools/list and keeps the long text, so `introduce {model, topic: "<tool>"}` can hand it out on demand.
// Keep these short: tests/mcp-tool-list-budget.test.js fails when tools/list grows past its budget. Put a rule in the
// refusal that meets it (the reply an agent sees at the point it matters) or in the tool's long description, not here.

export const SHORT = {
  list_models: 'List the models here (* open, ☁ kept in the library) and library shelves not pulled yet (id=cloud:<id>).',
  open_model: 'Open a model by name or id; later tools work on it. ☁ shelves open read-only; edit:true checks one out to you until close_model (or 15 minutes idle).',
  close_model: 'Done editing a ☁ shelf opened with edit:true: sends what is pending and checks it in.',
  new_model: 'Start a new model and open it. kind: "fact" (default) or "literature" (writing). sketch:true opens the Pad in the live view. To bring a draft in use import_draft.',
  edit_model: 'Rename the open model; set its description, preface, goal (Markdown) or tags (the whole set; [] clears); kind:"literature" converts a stickyless outline. A published build book takes description, preface, tags only.',
  outline: 'Read the open model: chapters, slices (S-number and stable #ref; slice tools take ref, S-number or title; S-numbers shift, refs never), stickies with fields, scenario counts, completeness gaps. scenarios:true lists each Given/When/Then.',
  add_steps: 'Add steps to a chapter (made if new), in order. Step kind "do" (screen?, command, event|events), "see" (events, readModel, list?, screen?) or "auto" (when, processor, command, event|events|result); optional name, fields ("orderId: o1, qty:number"; "x ← Sticky.y" maps a source), screenFields, description, scenarios. All checked first: an error names the step and adds nothing. After "Numbering changed:" use refs.',
  add_scenarios: 'Add Given/When/Then scenarios to a slice (#ref, S-number or title), or many with path. A scenario: name, given [{event, values}], when {values, command?} or {query} (a view), then {event, values} | {rejected: reason} | {nothing: why} | {readModel?, values|rows}, mustHave. All checked first.',
  edit_slice: 'Edit a slice (#ref, S-number or title; after "Numbering changed" use ref or title): name, description, fields, chapter, refined (needs scenarios or a waiver; any other edit clears it), confirmDraft, waived, delete (ref or exact title), person, automation {when, processor, view?}, reads, stopReading, stopTrigger, add/remove stickies.',
  fix_gaps: 'List the information completeness gaps of the open model (slice, chapter or book), each with fix ids for apply_fix. ☑ Refined slices are listed, never changed.',
  apply_fix: 'Apply fixes from fix_gaps: fixes [ids] (checked first, one undo) or kind (+ chapter) for every open fix of a kind; how goes with system. Never changes a ☑ Refined slice.',
  map_field: 'Say a field comes from another sticky\'s field ("Payment requested.orderRef ← Order placed.orderId"); from is "Sticky.field" or an event name. add:true adds a source, remove:true drops this one, unmap:true clears all, items:true maps item fields. Refused for a loop, a missing field or a ☑ Refined slice.',
  trace_field: 'Trace a field through the book in timeline order, with renames and ⚠ where it has no source.',
  set_fields: 'Give one sticky of a slice exactly these fields (missing added, unlisted removed; "name: value" an example). Marks: ^name from an earlier event, ?name query parameter, <x> hidden, x* required, x? optional, []{View} on a screen. Shared stickies change on every slice; kind picks among same-named ones.',
  mark_event: 'Change an event sticky\'s marks: external (true another system\'s, false clears), published (false, true or {to}: an integration event), storage (null clears, {kind, name?} kept elsewhere). Any in one call; external and published are exclusive. Never changes a ☑ Refined slice.',
  rename_sticky: 'Rename a sticky in place (command, event, read model, screen, processor); every slice and scenario follows. slice and kind narrow a shared name.',
  edit_sketch: 'Set a screen sticky\'s wireframe text (first line the title, then lines such as "{ My ledger: lines, total }", "[ Amount ]", "( Add )"). Fields in a { View: fields } box are added to that read model.',
  delete_scenario: 'Delete one scenario of a slice by name (slice by #ref or exact title). To change one, delete and re-add it.',
  clone_slice: 'Clone a slice as an alternate ending after it, reusing its stickies. keep {screen, command, events, scenarios} (default screen, command); ending: "Event" gives it a new event; name.',
  publish_public: 'Publish (or re-publish) a kept book to the public library. Librarian account only (others: donate_public). Check it has no real names. Needs connect_library.',
  unpublish_public: 'Take a kept book down from the public library. Needs connect_library.',
  donate_public: 'Offer a kept book to the librarian for the public library. Needs connect_library.',
  public_library: 'List the public library, your donations and (librarian) donations awaiting a decision. Needs connect_library.',
  decide_donation: 'Librarian: accept (withoutCredit clears the credit) or decline (reason required) a waiting donation.',
  split_endings: 'Split a change slice with 2+ outcome events into one slice per outcome (alternate clones). Never changes a ☑ Refined slice.',
  link_work_item: 'Link the book, a chapter or a slice to a work item by its full URL (Jira, Azure DevOps, any link). chapter: its name; slice: #ref, S-number or title.',   // feature: work-item-links
  unlink_work_item: 'Take a work item link off the book, a chapter or a slice (give the same url).',   // feature: work-item-links
  flows_for_alternates: 'Put alternate endings into flows of their chapter (chapter: default all).',
  checkout_log: 'Who worked on a library book, one line per stint, newest first. model: default the open one. Needs connect_library.',
  rename_flow: 'Rename a flow of a chapter (by the chapter\'s name and the flow\'s current name).',
  remove_sticky: 'Delete a sticky from the whole book once no slice or scenario uses it (edit_slice {remove} first); refused otherwise, naming the users.',
  move_slice: 'Put a slice right after another one (an automation moves with its other half). For another chapter use edit_slice {chapter}.',
  edit_chapter: 'Rename a chapter, move it to a position (1 = first), set its one-line goal ("" clears), or delete it (only when empty).',
  edit_goals: 'Set the book\'s goal (Markdown) and one-line description; add acceptance criteria [{text, chapters?, proofs?}] (replaceCriteria:true replaces). Refused for an unknown chapter or a criterion with no text.',
  link_proof: 'Tie an acceptance criterion (its text, unique start, or list number) to the ★ must-have scenario that proves it; slice picks between same-named scenarios.',
  unlink_proof: 'Take a scenario off a criterion it proves (same arguments as link_proof).',
  arrange_chapters: 'Order the chapters (order lists every chapter once, by name) and group them in parts (parts [{name, starts}], renameParts [{from, to}]). One undo.',
  add_comment: 'Comment on a slice or one of its scenarios (scenario: name; part: given, when or then); in a literature book on a sentence. Signed "ItsyBOT · <as>". Works on a checked-out shelf.',
  resolve_comment: 'Resolve an open comment by its id (cm_… in the outline).',
  outline_article: 'Outline an article as a new book: chapters are sections, points have claim, thought, sources [{ref, public}]. The author approves it, then write_paragraphs.',
  write_paragraphs: 'Write the text of a point (slice: S-number or its claim) as paragraphs. Refused until the author approves the structure, and when a paragraph is the author\'s, was edited by the author, or the point is ☑ Refined. replace:true swaps the point\'s paragraphs.',
  remove_paragraph: 'Remove one of your own paragraphs from a point by index or start of its text. Refused when it is the author\'s, was edited by the author, or the point is ☑ Refined.',
  import_draft: 'Import a Markdown draft as a new literature book and open it: headings are chapters, paragraphs points, sentences lines, verbatim, signed as the author.',
  export_draft: 'The open literature book as Markdown in reading order.',
  add_gap: 'Mark an open point the person fills. FACT book: {slice, field?, sticky?, note}. LITERATURE book: ask for a line, an empty point after another (after: S-number). You can never fill a gap: comment instead.',
  fill_gap: 'FACT book: close a gap by its number ("G1"), with an optional answer. LITERATURE book: always refused, only the author fills a gap.',
  suggest_edits: 'Suggest minimal edits to the author\'s sentences in a literature book: [{slice, sentence, find, replace, why}]. Each is checked alone; only the author accepts them.',
  park_point: 'Set a paragraph (S-number) aside in the Parked chapter; unpark:true puts it back.',
  press_queue: 'List the plans sent to press that wait for a builder, and those being built (and by whom).',
  start_building: 'Take a plan sent to press to build it: it is checked out to you and its refined slices listed. Then generate_specs, build, deploy, finish_building, reporting each slice with report_progress.',
  finish_building: 'Check the plan you are building back in with its build: the app\'s newest build book is attached, slices it has go Done. Refused when the build is older than the work. against names the build book when it is not "<app> · built".',
  retire_plan: 'Retire a plan that has shipped: its slices are matched to the app\'s built book (against: one or a list), marked built, the plan put away. A slice the build lacks is refused, naming it; map pairs renamed slices. Before using anyway or evidence read introduce {model, topic:"retire_plan"}.',
  supersede_build: 'Put away a build book that newer ones replaced: book, by (its successors), reason?. A newer edition makes it live again.',   // feature: supersede
  reject_plan: 'Turn a plan down without deleting it: it stays on the shelf, read only (reason optional). Refused while a builder has it. A shipped plan: retire_plan.',   // feature: reject-plan
  reopen_plan: 'Make a rejected plan (or one retired on the owner\'s word with retire_plan {anyway}) a plan again. Refused for any other.',   // feature: reject-plan
  report_progress: 'While building a plan from start_building: say where a slice is. step: started, red, green (tests {passing, total}), pr (number or url) or stuck (note). Report each slice at each step.',
  generate_specs: 'Write the open board\'s refined, unbuilt slices into an app repo as Given/When/Then spec files with NotBuiltYet stubs (pending). Re-run after changes: specs are rewritten, stubs never. language: js; dir: default tests/gwt.',
  import_file: 'Bring a file in as a new local model and open it: .eventbook, model JSON, test export (-built.json), .test.json, board export (-plan.json), docs/slices.json or an EMD file (.emd.md). Only files under the home folder.',   // feature: emd
  keep_model: 'Keep the open model in the library and get its book link (?book=), the way to hand over a plan. Needs connect_library.',
  live_view: 'Open a page that shows the open model live (open:false skips the browser). view:"pad" shows the Pad.',
  share_link: 'A library book: its book link (?book=). Otherwise upload a copy and get a ?m= link for someone outside the library. To hand over a plan: keep_model.',
  list_shares: 'List your share links, newest first.',
  remove_share: 'Remove a share link (the ?m= link or its id). Only the one who shared it can.',
  export_file: 'Save the open model as a file. format "eventbook" (default, history:true to keep it), "model" (clean model JSON; import_file reads it back) or "emd" (an Event Model Diagram, .emd.md).',   // feature: emd
  connect_library: 'Connect to the library as a device on the account: {email} (and {invite} the first time) sends a code; then {code}. The token is kept in a secrets file, never shown.',
  disconnect_library: 'Sign this machine out of the library.',
  update_eventbook: 'Update Event Book\'s agent tools (this MCP server) by fast-forward pull of its checkout; reports old → new version. Then reconnect with /mcp.',
  introduce: 'Call this first in a session: model is which model you are, name the session\'s name (optional). Loans, the press and edits are then signed "ItsyBOT · <name> · <model>". topic: a tool\'s name (or "all") returns its full notes and rules.',
  pad_outline: 'Read the open book\'s Pad as text: frames, notes by kind, linked copies, what pad_make_chapter would bring. positions:true adds x,y.',
  pad_add_notes: 'Add notes to the Pad in one batch. Each: kind (command, event, view, hotspot, note, scenario, screen, automation, arrow) or colour, text (first line the name, then "- field" lines; scenario: "★ name", Given … / When … / Then …; screen: "{ Read model }", "[ Input ]", "( Button )"; automation: "reads <view>", "→ <command>"), frame (made if new; a top-level frame is the default). Sketch first, then pad_make_chapter.',
  pad_frame: 'Put a named frame round notes already on the Pad (ids or first lines).',
  pad_link_copy: 'Make a linked copy of a note (🔗, one text in two places) in a frame (made if new) or loose.',
  pad_move: 'Move a note into a frame (to: {frame}) or to a spot (to: {x, y}), or a frame with its notes; an arrow can take over: [frames].',
  pad_remove: 'Take notes and/or frames off the Pad (a frame goes without its notes; a made chapter stays).',
  pad_rename_frame: 'Rename a frame (name or id).',
  pad_make_chapter: 'Make a chapter from frames: one slice per frame (command or view, events, fields, hotspots as comments, notes as description, scenario notes as scenarios). Previews and reports warnings; a made frame is refused. include: hotspots, notes, scenarios (default all).',
  pad_update_chapter: 'Carry later changes of a made frame\'s sketch over to its slice (nothing is ever removed). frame: name or id.'
};

// Parameter notes: tool → { path: text }; path is dotted, "[]" steps into array items
export const PARAMS = {
  open_model: { quiet: 'Reply with one status line, no outline' },
  add_steps: { context: 'Context (system or module) for the chapter' },
  add_scenarios: { path: 'JSON file under the home folder: [{slice, scenarios}] or {"<ref>": [scenarios]}' },
  edit_slice: {
    stopReading: 'Automation stops reading this view',
    reads: 'Automation reads this existing view',
    stopTrigger: 'Event the automation stops starting on',
    alternateOf: 'Slice this is an alternate of, or null',   // feature: clone-slice
    add: 'Events to put on the slice: name or {name, storage?, external?, published?, to?}',
    remove: 'Sticky names to take off the slice'
  },
  set_fields: { kind: 'Picks among same-named stickies', description: 'Up to 300 characters; "" clears' },
  mark_event: { kind: 'Picks among same-named stickies' },
  rename_sticky: { kind: 'Picks among same-named stickies', description: 'Up to 300 characters; "" clears' },
  donate_public: {
    note: null, donorName: 'Who the librarian is told it is from (default: nobody)',
    credit: 'Public credit (default anonymous): kind, and for "name-house" name and house',
    'credit.name': null, 'credit.house': null, 'credit.initials': null, 'credit.colour': null
  },
  link_work_item: { target: null },   // feature: work-item-links
  unlink_work_item: { target: null },   // feature: work-item-links
  finish_building: { against: 'Build book (id or exact name), when it is not "<app> · built"' },
  retire_plan: {
    against: 'Build book (id or name), or a list when the app is split',
    map: 'Pairs {slice, built} for slices the build names differently',
    evidence: 'Why unmatched slices count as built (recorded, never retires)',
    anyway: 'Only on the owner\'s explicit word in chat: {herWords (quoted exactly), when?}'
  },
  pad_add_notes: { 'notes[].over': 'Arrow only: the frames (names or ids) it heads' }
};

const walk = (props, path) => {
  const [head, ...rest] = path.split('.');
  const star = head.endsWith('[]');
  const key = star ? head.slice(0, -2) : head;
  let p = props?.[key];
  if (!p) return null;
  if (star) p = p.items;
  return rest.length ? walk(p?.properties, rest.join('.')) : p ? { owner: star ? p : props, key: star ? null : key, prop: p } : null;
};

// Swaps in the short descriptions. Returns the long ones (tool → full notes) for introduce {topic}.
export function applyShortDocs(tools) {
  const notes = new Map();
  for (const tool of tools) {
    const params = [];
    const collect = (props, pre) => Object.entries(props || {}).forEach(([k, v]) => {
      if (v?.description) params.push(`  ${pre}${k}: ${v.description}`);
      collect(v?.properties, `${pre}${k}.`); collect(v?.items?.properties, `${pre}${k}[].`);
    });
    collect(tool.inputSchema?.properties, '');
    notes.set(tool.name, [tool.description, ...(params.length ? ['Parameters:', ...params] : [])].join('\n'));
    // A feature's own tools may carry their short form (short, shortParams), so the feature stays in its folder
    const short = tool.short ?? SHORT[tool.name], shortParams = tool.shortParams ?? PARAMS[tool.name];
    delete tool.short; delete tool.shortParams;
    if (short) tool.description = short;
    for (const [path, text] of Object.entries(shortParams || {})) {
      const hit = walk(tool.inputSchema.properties, path);
      if (!hit) continue;
      if (text === null) delete hit.prop.description; else hit.prop.description = text; // null drops the note: the name says it
    }
  }
  return notes;
}
