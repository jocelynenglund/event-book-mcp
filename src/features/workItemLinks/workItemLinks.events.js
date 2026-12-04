// The events of the Work Item Links feature (this folder is the feature: see README.md)
export const WorkItemLinkEvents = {
  WorkItemLinked: 'WorkItemLinked',     // the book, a chapter or a slice points at a work item { target: 'book'|'chapter'|'slice', targetId (null for the book), url, label, kind: 'jira'|'azure-devops'|'link', at }
  WorkItemUnlinked: 'WorkItemUnlinked'  // the link is taken off { target, targetId, url }
};
