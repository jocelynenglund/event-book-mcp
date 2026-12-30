// FIELD EXAMPLES - Draft Check (SV): a scenario that is still a draft, so it can be marked and confirmed (null: it is not one).
export function draftCheck(book, scenarioId) {
  return book.scenarios[scenarioId]?.draft ? { scenarioId, label: 'Draft', note: 'Written from the examples', button: 'Looks right' } : null;
}
