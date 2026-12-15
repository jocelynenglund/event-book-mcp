// ===========================================
// SOURCE - Links into the code a model was built from (repo + commit, from a test export)
// ===========================================

// The repo as an address: { host: 'github'|'azure'|'gitlab'|'bitbucket'|null, url } or null.
// Accepts 'owner/name' (GitHub), 'org/project/name' (Azure DevOps), or a full https:// address
// (Azure DevOps dev.azure.com or *.visualstudio.com, GitLab, Bitbucket, GitHub).
export function parseRepo(repo) {
  const r = String(repo || '').trim().replace(/\/+$/, '').replace(/\.git$/, '');
  if (!r) return null;
  if (!/^https?:\/\//i.test(r)) {
    const parts = r.split('/').filter(Boolean);
    if (parts.length === 2) return { host: 'github', url: `https://github.com/${parts.join('/')}` };
    if (parts.length === 3) return { host: 'azure', url: `https://dev.azure.com/${parts[0]}/${parts[1]}/_git/${parts[2]}` };
    return null;
  }
  let u;
  try { u = new URL(r); } catch { return null; }
  const host = u.hostname.toLowerCase().replace(/^www\./, '');
  const url = `${u.origin}${u.pathname}`.replace(/\/+$/, '');
  if (host === 'github.com') return { host: 'github', url };
  if (host === 'dev.azure.com' || host.endsWith('.visualstudio.com')) return { host: 'azure', url };
  if (host === 'gitlab.com' || host.startsWith('gitlab.')) return { host: 'gitlab', url };
  if (host === 'bitbucket.org') return { host: 'bitbucket', url };
  return { host: null, url };
}

const encodePath = path => String(path).replace(/^\/+/, '').split('/').map(encodeURIComponent).join('/');

// The repo's home page, or null
export const repoLink = repo => parseRepo(repo)?.url || null;

// A commit in the repo, or null
export function commitLink(repo, sha) {
  const p = parseRepo(repo);
  if (!p || !sha) return null;
  if (p.host === 'bitbucket') return `${p.url}/commits/${encodeURIComponent(sha)}`;
  if (p.host === 'gitlab') return `${p.url}/-/commit/${encodeURIComponent(sha)}`;
  return `${p.url}/commit/${encodeURIComponent(sha)}`;
}

// A file (and line) at a commit, or null where the host is unknown (show the text only)
export function codeLink({ repo, sha, path, line }) {
  const p = parseRepo(repo);
  if (!p || !path) return null;
  const at = sha || 'HEAD', file = encodePath(path);
  if (p.host === 'github') return `${p.url}/blob/${at}/${file}${line ? `#L${line}` : ''}`;
  if (p.host === 'gitlab') return `${p.url}/-/blob/${at}/${file}${line ? `#L${line}` : ''}`;
  if (p.host === 'bitbucket') return `${p.url}/src/${at}/${file}${line ? `#lines-${line}` : ''}`;
  if (p.host === 'azure') {
    const version = sha ? `GC${sha}` : 'GBmain';
    const lines = line ? `&line=${line}&lineEnd=${line}&lineStartColumn=1&lineEndColumn=1&lineStyle=plain` : '';
    return `${p.url}?path=/${file}&version=${version}${lines}&_a=contents`;
  }
  return null;
}

// The repo's web address (state-based wrappers over the pure functions above), or null
export const repoUrl = state => repoLink(state?.modelSource?.repo);

// The repo's name for a link: 'owner/name' (Azure DevOps: 'project/name')
export function repoName(state) {
  const p = parseRepo(state?.modelSource?.repo);
  if (!p) return '';
  if (p.host === 'azure') return p.url.replace(/^https?:\/\/[^/]+\//, '').split('/').filter(s => s !== '_git').slice(-2).join('/');
  return p.url.replace(/^https?:\/\/(www\.)?[^/]+\//, '');
}

export const commitUrl = (state, sha) => commitLink(state?.modelSource?.repo, sha);

export const sourceUrl = (state, file, line) => codeLink({ repo: state?.modelSource?.repo, sha: state?.modelSource?.commit, path: file, line });

// "🧪 tests @ f29156c · build 412 · 25 Oct, 10:31": tells same-named imports apart
export function sourceSummary(state) {
  const src = state?.modelSource;
  if (!src?.commit) return '';
  const when = src.createdAt ? new Date(src.createdAt) : null;
  const at = when && !isNaN(when) ? when.toLocaleString([], { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '';
  return ['🧪 tests @ ' + src.commit.slice(0, 7), src.build ? `build ${src.build}` : '', at].filter(Boolean).join(' · ');
}

export const sourceLabel = src => src?.file ? `${src.file}${src.line ? `:${src.line}` : ''}` : '';
