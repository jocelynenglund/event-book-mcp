// What the agent tools (tools/eventpad-mcp) say about Work Item Links: link_work_item and unlink_work_item.
// The slice is found as every tool finds one (#ref, S-number or title), the chapter by its name; the book needs neither.
import { linkWorkItem, unlinkWorkItem } from './workItemLinks.command.js';
import { linksFor, labelOf } from './workItemLinks.rules.js';

export const workItemLinkTools = ({ state, findSlice, nameOf, S }) => {
  const resolve = ({ target, chapter, slice }) => {
    if (target === 'book') return { targetId: null, what: 'the book' };
    if (target === 'chapter') {
      if (!chapter) throw new Error('Give chapter (its name) to link a chapter');
      const st = state();
      const ch = Object.values(st.chapters).find(x => x.name.trim().toLowerCase() === String(chapter).trim().toLowerCase());
      if (!ch) throw new Error(`No chapter "${chapter}" (chapters: ${st.chapterOrder.map(id => st.chapters[id]?.name).join('; ')})`);
      return { targetId: ch.id, what: `chapter ${ch.name}` };
    }
    if (target === 'slice') {
      if (!slice) throw new Error('Give slice (#ref, S-number or title) to link a slice');
      const s = findSlice(slice);
      return { targetId: s.id, what: nameOf(s, state()) };
    }
    throw new Error('target is book, chapter or slice');
  };
  const props = { target: { type: 'string', enum: ['book', 'chapter', 'slice'], description: 'What the link is on: the book (its link), a chapter (a feature) or a slice (a story, task or bug)' }, chapter: S, slice: S, url: S };
  return [
    { name: 'link_work_item', edits: true,
      description: 'Link the book (its link), a chapter (a feature) or a slice (a story, task or bug) to a work item by its full URL. A Jira link reads KEY-123, an Azure DevOps one #123, any other link its host. `chapter` is its name, `slice` a #ref, S-number or title. Refused when it is not a full link, already linked, or the chapter or slice is not there. They show as one quiet chip on the board, the Outline and the slice page. The clean JSON and the plain-text model file and the public library leave links out; .eventbook files and share links keep them. One undo step.',
      inputSchema: { type: 'object', properties: props, required: ['target', 'url'] },
      run: args => {
        const { targetId, what } = resolve(args);
        const refused = linkWorkItem(args.target, targetId, args.url);
        if (refused) throw new Error(refused);
        return `${what}: linked ${labelOf(args.url).label} (now ${linksFor(state(), args.target, targetId).map(l => l.label).join(', ')}).`;
      } },
    { name: 'unlink_work_item', edits: true,
      description: 'Take a work item link off the book, a chapter or a slice (target, chapter or slice, and the same url it was linked with). Refused when it is not linked. One undo step.',
      inputSchema: { type: 'object', properties: props, required: ['target', 'url'] },
      run: args => {
        const { targetId, what } = resolve(args);
        const refused = unlinkWorkItem(args.target, targetId, args.url);
        if (refused) throw new Error(refused);
        const left = linksFor(state(), args.target, targetId).map(l => l.label);
        return `${what}: unlinked ${labelOf(args.url).label}${left.length ? ` (still ${left.join(', ')})` : ' (none left)'}.`;
      } }
  ];
};
