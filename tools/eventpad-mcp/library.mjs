// The MCP server's rules for the library on the server, as plain functions (no files, no
// network): the device token's line in ~/.secrets/eventpad.env, the shelves listed next to
// the local models, and the agent on loan: a shelf opened for editing is checked out to the
// agent, which holds it until it closes it, goes idle, exits or the phone takes it back.
// Scenarios: tests/gwt/agent-tools.test.mjs (chapter "Agent tools").

export const TOKEN_KEY = 'EVENTPAD_DEVICE_TOKEN';
export const DISCONNECTED = 'disconnected — connect_library again';
export const CHANGED = 'changed on your phone — reopen it';
export const READ_ONLY = 'opened read-only — open_model {edit:true} to edit';
export const CHECKED_IN = 'checked in — open_model {edit:true} to edit again';
export const heldElsewhere = h => `checked out on ${h?.deviceName || 'another device'} — check it in on the phone first`;
export const takenBack = h => `taken back on ${h?.deviceName || 'another device'} — reopen it to read`;

// The agent signs in as an agent: the server records its kind, the phone shows it as one
export const DEVICE_KIND = 'agent';
// 15 minutes without a tool call and the agent checks in what it holds
export const IDLE_MS = 15 * 60 * 1000;

const isTokenLine = line => new RegExp(`^\\s*(export\\s+)?${TOKEN_KEY}\\s*=`).test(line);
const lines = text => (text ? text.replace(/\n$/, '').split('\n') : []);
const join = list => (list.length ? list.join('\n') + '\n' : '');

// The token in a secrets file's text, or null
export function readToken(text) {
  const line = lines(text).find(isTokenLine);
  if (!line) return null;
  const value = line.slice(line.indexOf('=') + 1).trim().replace(/^(['"])(.*)\1$/, '$2');
  return value || null;
}

// The file's text with the token line set (replaced where it was, else added); other lines kept
export function withToken(text, token) {
  const list = lines(text);
  const at = list.findIndex(isTokenLine);
  const line = `${TOKEN_KEY}=${token}`;
  const out = list.flatMap((l, i) => (i === at ? [line] : isTokenLine(l) ? [] : [l]));
  if (at < 0) out.push(line);
  return join(out);
}

// The file's text without the token line
export const withoutToken = text => join(lines(text).filter(l => !isTokenLine(l)));

// Text with every token in it blanked out
export function scrub(text, ...tokens) {
  let out = String(text ?? '');
  tokens.filter(t => t && String(t).length >= 4).forEach(t => { out = out.split(String(t)).join('[token]'); });
  return out;
}

// The session label the agent gave with introduce {model, name}: kept in memory for this server process only
let introduced = { model: '', name: '' };
// An opaque id of this session (random per server process, new again with introduce): sent with every write and loan call, so the
// library's checkout log tells two sessions of the same agent apart (feature: checkout-log)
const newSession = () => 'p_' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4); // feature: checkout-log
let sessionId = newSession(); // feature: checkout-log
export const sessionOf = () => sessionId; // feature: checkout-log
export const introduce = ({ model = '', name = '' } = {}) => {
  introduced = { model: String(model ?? '').trim().slice(0, 30), name: String(name ?? '').trim().slice(0, 40) };
  sessionId = newSession(); // feature: checkout-log
  return introduced;
};

// An agent signs as ItsyBOT, with its session's name and model when it has them: the tool's `as` (which wins
// alone), else introduce's name or EVENTPAD_AGENT_NAME (the MCP can't see Claude Code's session name) and the
// introduced model, else plain "ItsyBOT". The whole label is at most 60 characters: the name gives way first.
export const agentName = (as = null, env = process.env) => {
  const explicit = String(as || '').trim().slice(0, 40);
  if (explicit) return `ItsyBOT · ${explicit}`;
  const model = introduced.model;
  let name = (introduced.name || String(env.EVENTPAD_AGENT_NAME || '').trim()).slice(0, 40).trim();
  const base = 'ItsyBOT';
  if (!model) return name ? `${base} · ${name}` : base;
  const room = 60 - `${base} · `.length - ` · ${model}`.length;
  name = name.slice(0, Math.max(0, room)).trim();
  return name ? `${base} · ${name} · ${model}` : `${base} · ${model}`;
};

// A comment's nickname is capped at 24 characters by the app (MAX_NICKNAME), so a comment is signed with the
// name only, never the model: "ItsyBOT · Codex". The model shows on loans, the press and edits.
const COMMENT_NICKNAME_MAX = 24;
export const commentName = (as = null, env = process.env) => {
  const explicit = String(as || '').trim().slice(0, 40);
  if (explicit) return `ItsyBOT · ${explicit}`.slice(0, COMMENT_NICKNAME_MAX).trim();
  const name = (introduced.name || String(env.EVENTPAD_AGENT_NAME || '').trim()).slice(0, 40).trim();
  return (name ? `ItsyBOT · ${name}` : 'ItsyBOT').slice(0, COMMENT_NICKNAME_MAX).trim();
};
// The device an agent connects as (its loans read "On loan to ItsyBOT · Planner")
export const deviceName = (as = null, env = process.env) => agentName(as, env);

// Every write and loan call says who makes it: the session's label and its id (feature: checkout-log). A body the server doesn't
// know the fields of (an older server) ignores them.
export const isWriteCall = (method, p) => method === 'POST' && /^\/models\/[^/]+\/(events|checkout|takeover|checkin)$/.test(String(p).split('?')[0]); // feature: checkout-log
export const withWriter = (method, p, body, env = process.env) => // feature: checkout-log
  isWriteCall(method, p) ? { ...(body || {}), label: agentName(null, env), session: sessionId } : body; // feature: checkout-log

// POST /auth/verify's body
export const verifyBody = (email, code, as = null, env = process.env) => ({ email, code: String(code).trim(), deviceName: deviceName(as, env), deviceKind: DEVICE_KIND });

// The idle time: EVENTPAD_IDLE_MS when it's a positive number (tests), else 15 minutes
export function idleMs(env = {}) {
  const n = Number(env.EVENTPAD_IDLE_MS);
  return Number.isFinite(n) && n > 0 ? n : IDLE_MS;
}

// What the server said no with
export const serverError = (status, body) => (body && typeof body.error === 'string' && body.error) || `Server said ${status}`;

// This device among her devices (GET /devices)
export const ownDevice = devices => (devices || []).find(d => d.current)?.deviceId || null;

// "cloud:<modelId>": a shelf that's on the server only
// "cloud:<id>", or a book link she pasted ("https://eventbook.itsybit.se/?book=<id>", or the old eventpad.itsybit.se)
export function parseCloudId(ref) {
  const text = String(ref || '').trim();
  const m = /^cloud:([A-Za-z0-9_-]{1,40})$/.exec(text) || /[?&]book=([A-Za-z0-9_-]{1,40})(?:[&#]|$)/.exec(text);
  return m ? m[1] : null;
}

// A shelf's events without the actions undone on any device
// Events in parts of at most ~800 KB of JSON (always at least one part): the server takes 1 MB a request
export function parts(events, max = 800_000) {
  const out = [[]];
  let size = 0;
  for (const e of events) {
    const n = JSON.stringify(e).length + 1;
    if (size + n > max && out[out.length - 1].length) { out.push([]); size = 0; }
    out[out.length - 1].push(e);
    size += n;
  }
  return out;
}

export const dropUndone = (events, undone = []) => { const u = new Set(undone || []); return (events || []).filter(e => !u.has(e.batch)); };

// open_model on a shelf whose holder (from the server) is holder: plain, it only reads;
// with edit it's checked out to the agent (or kept, when it holds it already). Held by
// another device: refused, no takeover.
export function decideOpen(holder, edit) {
  if (!edit) return { mode: 'read' };
  if (holder && !holder.you) return { refuse: heldElsewhere(holder) };
  return { mode: 'edit', checkout: !holder };
}

// May an edit go up to a shelf pulled at link {position, undone, holding}, the server now
// saying {position, events (since that position), undone, holder}? Only while the agent
// holds it: opened read-only, refused; taken back (or checked in meanwhile), refused and
// let go (release); changed since, refused. No silent merge, no takeover.
export function decideWrite(link, server) {
  if (!link.holding) return { refuse: READ_ONLY };
  const h = server.holder;
  if (!h || !h.you) return { refuse: h ? takenBack(h) : CHECKED_IN, release: true };
  const seen = new Set(link.undone || []);
  if ((server.events || []).length || (server.undone || []).some(b => !seen.has(b))) return { refuse: CHANGED };
  return { push: true };
}

// The push was refused (409) with holder: the phone took it in between the check and the push
export const afterConflict = holder => ({ refuse: holder && !holder.you ? takenBack(holder) : CHECKED_IN, release: true });

// close_model: send what's pending (events made here not yet on the server), then check in
export function decideClose(link, pending) {
  if (!link) return { nothing: 'not a shelf from the library: nothing to check in' };
  if (!link.holding) return { nothing: 'opened read-only: nothing to check in' };
  return { push: pending > 0, checkin: true };
}

// The shelves (local ids) to check in by themselves: all it holds, once idle for ms
export function idleCheckIns(links, lastCallAt, now, ms) {
  if (now - lastCallAt < ms) return [];
  return Object.entries(links || {}).filter(([, l]) => l?.holding).map(([id]) => id);
}

const when = iso => String(iso || '').slice(0, 16).replace('T', ' ');
const holderNote = h => (!h ? '' : h.you ? ', checked out to you' : `, checked out on ${h.deviceName || 'another device'}`);

// list_models: the local models (linked ones marked ☁), then the server shelves not here yet.
// local: [{id, name, slices, open, serverId?}]; cloud: GET /library rows, or null when not connected
export function libraryLines(local, cloud) {
  const rows = new Map((cloud || []).map(r => [r.modelId, r]));
  const out = local.map(m => {
    const row = m.serverId ? rows.get(m.serverId) : null;
    return `${m.open ? '* ' : '  '}${m.serverId ? '☁ ' : ''}${m.name || 'Untitled model'}${m.tags?.length ? ` [${m.tags.join(', ')}]` : ''} (${m.slices} slices${holderNote(row?.holder)}) id=${m.id}`;
  });
  const linked = new Set(local.map(m => m.serverId).filter(Boolean));
  (cloud || []).filter(r => !linked.has(r.modelId)).forEach(r =>
    out.push(`  ☁ ${r.name || 'Untitled model'} (${r.count} events, changed ${when(r.updatedAt)}${holderNote(r.holder)}) id=cloud:${r.modelId}`));
  return out.join('\n');
}

// null when every argument is one the tool takes; else why not
export function checkArgs(tool, args) {
  const allowed = Object.keys(tool.inputSchema?.properties || {});
  const extra = Object.keys(args || {}).find(k => !allowed.includes(k));
  if (extra === undefined) return null;
  return `${tool.name} has no argument "${extra}" (it takes: ${allowed.length ? allowed.join(', ') : 'none'})`.replace('takes: none', 'takes none');
}

