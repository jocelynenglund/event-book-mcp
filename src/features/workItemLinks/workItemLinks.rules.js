// ===========================================
// WORK ITEM LINKS - The rules (pure): what a pasted link is called, and what linking or unlinking one needs.
// The book can link to a work item, a chapter to a feature, a slice to stories, tasks and bugs: a link is a URL with a short label.
// Link Work Item: Given a slice, chapter or the book → Then WorkItemLinked. Refused: not a full link, unknown slice or chapter, already linked.
// Unlink Work Item: refused when it is not linked.
// ===========================================

export const TARGETS = ['book', 'chapter', 'slice'];

const safeUrl = text => {
  const t = String(text ?? '').trim();
  if (!/^https?:\/\/\S+$/i.test(t)) return null;
  try { return new URL(t); } catch { return null; }
};

// What a link is called: Jira KEY-123, Azure DevOps #123, any other link its host (no www). -> { label, kind, host } or null (not a link)
export function labelOf(text) {
  const u = safeUrl(text);
  if (!u) return null;
  const host = u.hostname.replace(/^www\./i, '').toLowerCase();
  const browse = /\/browse\/([A-Z][A-Z0-9_]*-\d+)(?:[/?#]|$)/i.exec(`${u.pathname}/`);
  if (host.endsWith('.atlassian.net') || browse) {
    const key = browse?.[1] || u.searchParams.get('selectedIssue') || '';
    if (/^[A-Z][A-Z0-9_]*-\d+$/i.test(key)) return { label: key.toUpperCase(), kind: 'jira', host };
  }
  const azure = /\/_workitems\/edit\/(\d+)/i.exec(u.pathname);
  if ((host === 'dev.azure.com' || host.endsWith('.visualstudio.com')) && azure) return { label: `#${azure[1]}`, kind: 'azure-devops', host };
  return { label: host, kind: 'link', host };
}

// The host a link points at, for the list under a label
export const hostOf = url => labelOf(url)?.host || '';

// The links of one thing, in the order they were made. target: 'book' | 'chapter' | 'slice'
export const linksFor = (state, target, targetId = null) =>
  (state.workLinks || []).filter(l => l.target === target && (l.targetId ?? null) === (target === 'book' ? null : targetId));

export const targetName = (state, target, targetId) =>
  target === 'book' ? (state.modelName || 'this book') : target === 'chapter' ? state.chapters?.[targetId]?.name : state.slices?.[targetId]?.name;

const sameUrl = (a, b) => String(a).trim().replace(/\/+$/, '') === String(b).trim().replace(/\/+$/, '');

// Link Work Item (pure): the book's state and { target, targetId, url, at } → { event } or { refused }
export function decideLink(state, { target, targetId = null, url, at } = {}) {
  if (!TARGETS.includes(target)) return { refused: 'Link it to the book, a chapter or a slice' };
  if (target === 'slice' && !state.slices?.[targetId]) return { refused: 'No such slice' };
  if (target === 'chapter' && !state.chapters?.[targetId]) return { refused: 'No such chapter' };
  const said = labelOf(url);
  if (!said) return { refused: "Paste the item's full link" };
  const link = String(url).trim();
  const id = target === 'book' ? null : targetId;
  if (linksFor(state, target, id).some(l => sameUrl(l.url, link))) return { refused: 'Already linked' };
  return { event: { target, targetId: id, url: link, label: said.label, kind: said.kind, at: at || new Date().toISOString() } };
}

// Unlink Work Item (pure): { target, targetId, url } → { event } or { refused }
export function decideUnlink(state, { target, targetId = null, url } = {}) {
  if (!TARGETS.includes(target)) return { refused: 'Not linked' };
  const id = target === 'book' ? null : targetId;
  const found = linksFor(state, target, id).find(l => sameUrl(l.url, url));
  return found ? { event: { target, targetId: id, url: found.url } } : { refused: 'Not linked' };
}

// The links a copy of the book still has (a share link of some slices): the book's, and those of the slices and chapters it holds
export const linksKept = (links, { slices = {}, chapters = {} } = {}) =>
  (links || []).filter(l => l.target === 'book' || (l.target === 'slice' && l.targetId in slices) || (l.target === 'chapter' && l.targetId in chapters));

// How links read on a chip: the first label, then how many more ("SHOP-142 +1")
export const chipText = links => links.length ? `${links[0].label}${links.length > 1 ? ` +${links.length - 1}` : ''}` : '';
