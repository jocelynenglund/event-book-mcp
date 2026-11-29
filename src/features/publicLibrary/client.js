// ===========================================
// PUBLIC LIBRARY - the share service's calls: the list anyone may read, and the owner's publish, update and take down.
// (feature: public-library, see README.md)
// ===========================================

import { API_BASE } from '../shareLink/link.js';
import { account } from '../sync/client.js';

export class PublicLibraryError extends Error { constructor(message, status) { super(message); this.status = status; } }

const authed = (json = false) => ({ ...(json ? { 'Content-Type': 'application/json' } : {}), ...(account()?.token ? { Authorization: `Bearer ${account().token}` } : {}) });

async function check(res, what) {
  if (res.ok) return res;
  const said = (await res.json().catch(() => null))?.error;
  throw new PublicLibraryError(said || `${what} (${res.status})`, res.status);
}

// The catalog: [{ publicId, title, blurb, slices, scenarios, publishedAt, shareId, by }]; null when it could not be reached
export async function fetchPublicLibrary() {
  try {
    const res = await fetch(`${API_BASE}/public-library`);
    return res.ok ? await res.json() : null;
  } catch (e) { return null; }
}

// One public book's entry by its public id (the address that never changes): { publicId, shareId, title, ... }.
// { gone: true } when it is not in the library (taken down); null when it could not be reached
export async function fetchPublicBook(publicId) {
  try {
    const res = await fetch(`${API_BASE}/public-library/${encodeURIComponent(publicId)}`, { cache: 'no-store' });
    if (res.status === 404) return { gone: true };
    return res.ok ? await res.json() : null;
  } catch (e) { return null; }
}

// This book's entry ({ published: false } when it has none); null when it could not be reached
export async function fetchPublicStatus(serverId) {
  try {
    const res = await fetch(`${API_BASE}/models/${encodeURIComponent(serverId)}/public`, { headers: authed() });
    return res.ok ? await res.json() : null;
  } catch (e) { return null; }
}

// Publish (or publish again: a new snapshot) the kept book; resolves to its entry
export async function publishPublic(serverId, { title, blurb, slices, scenarios }) {
  const res = await check(await fetch(`${API_BASE}/models/${encodeURIComponent(serverId)}/public`,
    { method: 'POST', headers: authed(true), body: JSON.stringify({ title, blurb, slices, scenarios }) }), 'Couldn\'t publish it');
  return res.json();
}

export const takeDownPublic = async serverId =>
  void await check(await fetch(`${API_BASE}/models/${encodeURIComponent(serverId)}/public`, { method: 'DELETE', headers: authed() }), 'Couldn\'t take it down');

// The take down of a public book by its public id: the donor's own, or any when the librarian
export const takeDownPublicById = async publicId =>
  void await check(await fetch(`${API_BASE}/public-library/${encodeURIComponent(publicId)}`, { method: 'DELETE', headers: authed() }), 'Couldn\'t take it down');

// ---------- Donations ----------

// Offer a kept book to the librarian; resolves to the donation ({ donationId, status: 'waiting', ... }).
// credit: { kind: 'name-house' | 'house' | 'anonymous', name?, house?, initials?, style?, colour? } (a server that doesn't know credits ignores it)
export async function donateBook(serverId, { title, note, donorName, slices, scenarios, credit }) {
  const res = await check(await fetch(`${API_BASE}/models/${encodeURIComponent(serverId)}/donate`,
    { method: 'POST', headers: authed(true), body: JSON.stringify({ title, note, donorName, slices, scenarios, ...(credit ? { credit } : {}) }) }), 'Couldn\'t donate it');
  return res.json();
}

// The donor's donations, newest first: [{ donationId, modelId, title, status, reason, publicId, shareId }]; null when not reached
export async function fetchMyDonations() {
  try {
    const res = await fetch(`${API_BASE}/donations/mine`, { headers: authed() });
    return res.ok ? await res.json() : null;
  } catch (e) { return null; }
}

// What the librarian has yet to decide: [{ donationId, title, donorName, note, slices, scenarios, shareId }]; null for anyone else
export async function fetchWaitingDonations() {
  try {
    const res = await fetch(`${API_BASE}/donations/waiting`, { headers: authed() });
    return res.ok ? await res.json() : null;
  } catch (e) { return null; }
}

// withoutCredit: the librarian accepts it with the donor's credit cleared (the entry says plain "Donated")
export const acceptDonation = async (donationId, { withoutCredit = false } = {}) =>
  void await check(await fetch(`${API_BASE}/donations/${encodeURIComponent(donationId)}/accept`,
    { method: 'POST', headers: authed(true), body: withoutCredit ? JSON.stringify({ withoutCredit: true }) : '{}' }), 'Couldn\'t accept it');

export const declineDonation = async (donationId, reason) =>
  void await check(await fetch(`${API_BASE}/donations/${encodeURIComponent(donationId)}/decline`,
    { method: 'POST', headers: authed(true), body: JSON.stringify({ reason }) }), 'Couldn\'t decline it');
