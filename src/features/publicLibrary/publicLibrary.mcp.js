import { liveScenarios } from '../../core/projections.js';
// What the agent tools (tools/eventpad-mcp) do for the public library: publish_public, unpublish_public, donate_public,
// public_library, decide_donation. (feature: public-library, see README.md)
// Given the server's own helpers: api(method, path, body) (it throws an error with .status), kept() (the kept books,
// [{serverId, name}]), connected() (a device token is kept), stateOf(serverId) (the book's state as the server holds it), app (the web app's address).

const norm = x => String(x || '').toLowerCase().replace(/[^a-z0-9]/g, '');
const S = { type: 'string' };
const count = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const enc = encodeURIComponent;
export const ONLY_LIBRARIAN = 'Only the librarian publishes directly: use donate_public';
const NOT_LIBRARIAN = 'Only the librarian does this';

// A public book's stable address (it always opens the newest version)
export const publicBookLink = (app, publicId) => `${app}?pub=${enc(publicId)}`;
export const publicLink = (app, shareId) => `${app}?m=${enc(shareId)}&from=public`;

export const publicLibraryTools = ({ api, connected, kept, stateOf, app }) => {
  // A kept book by name, id or cloud:<id>
  const book = async want => {
    if (!want) throw new Error('Which book? Give its name or id (one of the kept books in the library)');
    const all = await kept();
    const w = String(want).replace(/^cloud:/, '');
    const picks = all.filter(b => b.serverId === w || norm(b.name) === norm(w));
    if (!picks.length) throw new Error(`No kept book "${want}": keep_model puts a book in the library first`);
    if (picks.length > 1 && !picks.some(b => b.serverId === w)) throw new Error(`More than one book is called "${want}": give its id (${picks.map(b => b.serverId).join(', ')})`);
    return picks.find(b => b.serverId === w) || picks[0];
  };
  // Slices and scenarios counted from the book as the web does
  const facts = async b => { const st = await stateOf(b.serverId); return { slices: Object.keys(st.slices).length, scenarios: liveScenarios(st).length }; };
  const forbidden = (e, said) => { if (e.status === 403) throw new Error(said); throw e; };

  return [
    { name: 'publish_public', description: 'Publish a kept book to the public library, or publish it again (a new snapshot replaces the old). Librarian only (the connected account must be the librarian\'s: others get "use donate_public"). The slices and scenarios are counted from the book. Anyone can read a published book: check it has no real names or work details. Needs connect_library. Reports the public id, its shelf and the link.',
      inputSchema: { type: 'object', properties: { model: { ...S, description: 'a kept book: name, id or cloud:<id>' }, title: { ...S, description: 'default: the book\'s name (80 characters)' }, blurb: { ...S, description: 'one line about it (200 characters)' } }, required: ['model'] },
      run: async ({ model, title, blurb }) => {
        const b = await book(model);
        const f = await facts(b);
        const had = (await api('GET', `/models/${enc(b.serverId)}/public`).catch(() => null))?.published === true;
        let entry;
        try { entry = await api('POST', `/models/${enc(b.serverId)}/public`, { title: title || b.name || undefined, blurb: blurb || '', ...f }); } catch (e) { forbidden(e, ONLY_LIBRARIAN); }
        return `${had ? 'Published again (a new snapshot)' : 'Published'} "${entry.title || b.name}" to the public library (${count(f.slices, 'slice')}, ${count(f.scenarios, 'scenario')}): publicId ${entry.publicId}, shelf ${entry.shelf || 'From the librarian'}.${entry.publicId ? `\nLink: ${publicBookLink(app, entry.publicId)}` : ''}\nunpublish_public takes it down.`;
      } },
    { name: 'unpublish_public', description: 'Take a kept book down from the public library (its share copy stops answering). Needs connect_library.',
      inputSchema: { type: 'object', properties: { model: { ...S, description: 'a kept book: name, id or cloud:<id>' } }, required: ['model'] },
      run: async ({ model }) => {
        const b = await book(model);
        try { await api('DELETE', `/models/${enc(b.serverId)}/public`); } catch (e) { if (e.status === 404) throw new Error(`"${b.name}" is not in the public library`); throw e; }
        return `Took "${b.name}" down from the public library.`;
      } },
    { name: 'donate_public', description: 'Offer a kept book to the librarian for the public library (for accounts that are not the librarian\'s; the librarian uses publish_public). A snapshot is taken now and waits for the librarian\'s decision; a book can wait once, an account can have 3 waiting. Needs connect_library.',
      inputSchema: { type: 'object', properties: { model: { ...S, description: 'a kept book: name, id or cloud:<id>' }, note: { ...S, description: 'a note for the librarian' }, donorName: { ...S, description: 'who the librarian is told it is from (not shown in public; default: nobody)' },
        credit: { type: 'object', description: 'how the book is credited in public (default: anonymous, shown as just "Donated"). kind "name-house" shows "Donated by <name> · <house>", "house" shows "Donated by <house>".',
          properties: { kind: { ...S, enum: ['anonymous', 'name-house', 'house'] }, name: { ...S, description: 'the person (name-house; up to 60 characters)' }, house: { ...S, description: 'the publishing house (up to 32 characters)' }, initials: { ...S, description: 'one to three letters for the seal' }, style: { ...S, enum: ['hanging', 'iron', 'stone', 'bronze'] }, colour: { ...S, enum: ['black', 'navy', 'oxblood', 'forest', 'cream'], description: 'the board colour (hanging style)' } }, required: ['kind'] } }, required: ['model'] },
      run: async ({ model, note, donorName, credit }) => {
        const b = await book(model);
        const f = await facts(b);
        const chosen = credit && typeof credit === 'object' ? credit : { kind: 'anonymous' };
        const r = await api('POST', `/models/${enc(b.serverId)}/donate`, { title: b.name || undefined, note: note || '', donorName: donorName || '', credit: chosen, ...f });
        return `Donated "${b.name}" (${count(f.slices, 'slice')}, ${count(f.scenarios, 'scenario')}), credited ${chosen.kind === 'name-house' ? 'by name and house' : chosen.kind === 'house' ? 'by its house' : 'anonymously'}: donation ${r.donationId}, ${r.status || 'waiting'} for the librarian.`;
      } },
    { name: 'public_library', description: 'The public library: its entries (title, shelf, credit, when published) and your own donations; for the librarian also the donations waiting for a decision (with ids for decide_donation). Needs connect_library.',
      inputSchema: { type: 'object', properties: {} },
      run: async () => {
        const entries = await api('GET', '/public-library', undefined, { auth: false });
        const lines = [`Public library: ${(entries.length === 1 ? '1 entry' : `${entries.length} entries`)}${entries.length ? ':' : '.'}`,
          ...entries.map(e => `  ${e.title} (${e.shelf || 'From the librarian'}${e.credit ? `, ${e.credit}` : ''}, ${count(e.slices, 'slice')}, ${count(e.scenarios, 'scenario')}, published ${String(e.publishedAt || '').slice(0, 10)}) publicId=${e.publicId} link: ${publicBookLink(app, e.publicId)}`)];
        if (!connected()) return `${lines.join('\n')}\nconnect_library shows your donations (and, for the librarian, the ones waiting).`;
        let waiting = null;
        try { waiting = await api('GET', '/donations/waiting'); } catch (e) { if (e.status !== 403) throw e; }
        if (waiting) {
          lines.push(waiting.length ? `Waiting for you (${waiting.length}):` : 'No donations waiting.');
          lines.push(...waiting.map(d => `  ${d.title} by ${d.donorName} (${count(d.slices, 'slice')}, ${count(d.scenarios, 'scenario')}) donationId=${d.donationId}${d.credit ? ` stamp="${d.credit}"` : ''}${d.note ? ` — "${d.note}"` : ''}\n    read it: ${publicLink(app, d.shareId)}`));
        } else {
          const mine = await api('GET', '/donations/mine').catch(() => []);
          if (mine?.length) lines.push('Your donations:', ...mine.map(d => `  ${d.title}: ${d.status}${d.reason ? ` (${d.reason})` : ''}${d.publicId ? ` publicId=${d.publicId}` : ''}`));
        }
        return lines.join('\n');
      } },
    { name: 'decide_donation', description: 'The librarian decides a waiting donation (public_library lists them): accept puts it on the Donated shelf, credited as the donor chose (withoutCredit: true clears the credit, so it shows plain "Donated"); decline needs a reason, which the donor sees. Needs connect_library.',
      inputSchema: { type: 'object', properties: { donation: { ...S, description: 'the donationId' }, accept: { type: 'boolean' }, withoutCredit: { type: 'boolean', description: 'when accepting: clear the donor\'s credit' }, reason: { ...S, description: 'required when declining' } }, required: ['donation', 'accept'] },
      run: async ({ donation, accept, withoutCredit, reason }) => {
        if (!donation) throw new Error('Which donation? Give its donationId (public_library lists them)');
        if (accept === true) {
          let r;
          try { r = await api('POST', `/donations/${enc(donation)}/accept`, withoutCredit === true ? { withoutCredit: true } : {}); } catch (e) { forbidden(e, NOT_LIBRARIAN); }
          return `Accepted donation ${donation}: "${r?.title || ''}" is on the Donated shelf${withoutCredit === true ? ' without credit' : ''}${r?.publicId ? ` (publicId ${r.publicId})` : ''}.`;
        }
        if (accept !== false) throw new Error('accept is true or false');
        if (!String(reason || '').trim()) throw new Error('Declining needs a reason (the donor sees it)');
        try { await api('POST', `/donations/${enc(donation)}/decline`, { reason: String(reason).trim() }); } catch (e) { forbidden(e, NOT_LIBRARIAN); }
        return `Declined donation ${donation}: "${String(reason).trim()}".`;
      } }
  ];
};
