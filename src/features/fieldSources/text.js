// ===========================================
// FIELD SOURCES - How the counts are worded (pure: parts and the agent tools say it the same way)
// ===========================================

// "3 open questions": information completeness is a planning guide (a field with no source is a question to answer when it helps), never a block
export const noSourceText = n => `${n} open ${n === 1 ? 'question' : 'questions'}`;
// "1 sticky to tidy"
export const tidyText = n => `${n} ${n === 1 ? 'sticky' : 'stickies'} to tidy`;
// "3 open questions · 1 sticky to tidy" (what there is to say; empty when nothing)
export const completenessText = (noSource, tidy) => [noSource && noSourceText(noSource), tidy && tidyText(tidy)].filter(Boolean).join(' · ');
