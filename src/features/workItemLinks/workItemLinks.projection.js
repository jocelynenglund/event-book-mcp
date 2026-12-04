// WORK ITEM LINKS - What the book's events say about its links (called by core/projections.js once per event, after its own handling)
// state.workLinks: [{ target, targetId, url, label, kind, at }], kept apart from the slices and chapters so nothing that copies one
// (an export, a summary) can take a link along by accident. A deleted slice's or chapter's links go with it.
import { WorkItemLinkEvents as E } from './workItemLinks.events.js';

const same = (l, d) => l.target === d.target && (l.targetId ?? null) === (d.targetId ?? null) && l.url === d.url;

export function projectWorkItemLinks(state, event) {
  const d = event.data || {};
  if (event.type === 'ModelSnapshot') { if (d.state?.workLinks?.length) state.workLinks = JSON.parse(JSON.stringify(d.state.workLinks)); else delete state.workLinks; return; }
  if (event.type === E.WorkItemLinked) {
    if (typeof d.url !== 'string') return;
    const list = state.workLinks || (state.workLinks = []);
    if (!list.some(l => same(l, d))) list.push({ target: d.target, targetId: d.targetId ?? null, url: d.url, label: d.label || d.url, kind: d.kind || 'link', at: d.at || null });
  } else if (event.type === E.WorkItemUnlinked) {
    if (state.workLinks) state.workLinks = state.workLinks.filter(l => !same(l, d));
  } else if (event.type === 'SliceDeleted') {
    if (state.workLinks) state.workLinks = state.workLinks.filter(l => !(l.target === 'slice' && l.targetId === d.sliceId));
  } else if (event.type === 'ChapterDeleted') {
    if (state.workLinks) state.workLinks = state.workLinks.filter(l => !(l.target === 'chapter' && l.targetId === d.chapterId));
  }
}
