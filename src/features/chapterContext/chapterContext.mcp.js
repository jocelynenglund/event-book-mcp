// What the agent tools (tools/eventpad-mcp) say about Chapter Contexts: set_chapter_context and mark_context_external, and the outline's "[Horizon · external]".
// The chapter is found by its name.
import { setChapterContext, markContextExternal, markContextInternal } from './chapterContext.command.js';
import { contextOfChapter, contextsOf } from './chapterContext.rules.js';

// "[Horizon · external]" after a chapter's name in the outline ('' for a chapter with no context)
export const contextTagText = (state, chapterId) => {
  const c = contextOfChapter(state, chapterId);
  return c ? ` [${c.name}${c.external ? ' · external' : ''}]` : '';
};

export const chapterContextTools = ({ state, S }) => {
  const find = name => {
    const st = state();
    const ch = Object.values(st.chapters).find(x => x.name.trim().toLowerCase() === String(name ?? '').trim().toLowerCase());
    if (!ch) throw new Error(`No chapter "${name}" (chapters: ${st.chapterOrder.map(id => st.chapters[id]?.name).join('; ')})`);
    return ch;
  };
  const list = () => contextsOf(state()).map(c => `${c.name}${c.external ? ' (external)' : ''}: ${c.chapterIds.map(id => state().chapters[id].name).join(', ')}`).join('; ') || 'none';
  return [
    { name: 'set_chapter_context', edits: true,
      short: 'Put a chapter in a context (system or module); an empty context takes it out.',   // what tools/list shows; the description is the full notes (introduce {topic})
      description: 'Put a chapter (by its name) in a context: the system or module it belongs to ("Orders", "Horizon"). An empty context takes it out. Names match without regard to case, and the first spelling written is kept. Refused: no such chapter, already in that context, no context to clear. One undo step. The reply lists the contexts now.',
      inputSchema: { type: 'object', properties: { chapter: S, context: S }, required: ['chapter', 'context'] },
      run: ({ chapter, context }) => {
        const ch = find(chapter);
        const refused = setChapterContext(ch.id, context);
        if (refused) throw new Error(refused);
        const now = contextOfChapter(state(), ch.id);
        return `${ch.name}: ${now ? `in ${now.name}${now.external ? ' (external)' : ''}` : 'no context'}. Contexts: ${list()}.`;
      } },
    { name: 'mark_context_external', edits: true,
      short: 'Mark a context as an external system we do not build (false undoes it): its chapters leave the plan and its counts.',   // what tools/list shows; the description is the full notes (introduce {topic})
      description: 'Mark a context as an external system (external: true, the default): one we do not build, modelled so we see what happens there. Its chapters leave the plan: no stage tabs, not counted to refine, ready or done, no specs generated, not compared or retired against a build, and no open questions asked of them (their events still count as sources for other chapters). external: false makes it ours again. Applies to every chapter in the context. Refused: no chapter has that context, already so. One undo step.',
      inputSchema: { type: 'object', properties: { context: S, external: { type: 'boolean' } }, required: ['context'] },
      run: ({ context, external = true }) => {
        const refused = external ? markContextExternal(context) : markContextInternal(context);
        if (refused) throw new Error(refused);
        return `${context} is ${external ? 'an external system' : 'ours'}. Contexts: ${list()}.`;
      } }
  ];
};
