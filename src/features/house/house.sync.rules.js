// ===========================================
// HOUSE - following the account (pure): which house events the account has and which a device holds, and how they are put together.
// (feature: house, see README.md)
// ===========================================

import { HouseEventTypes } from './house.rules.js';

export const MAX_EVENT_BYTES = 4096;     // what the account stream takes of one event
export const MAX_PER_CALL = 20;          // events in one upload

const KNOWN = new Set(Object.values(HouseEventTypes));
// The kind a server that has only the deed knows: deeds go up first, in uploads of their own, so a server that has not learnt the
// amendments yet (it refuses a call holding one) never holds the deeds back
const DEED = HouseEventTypes.HouseEstablished;

// The same event on two devices has the same moment and the same words
export const houseKey = e => e.type === DEED
  ? `${e.type}|${e.data?.at ?? ''}|${e.data?.name ?? ''}`
  : `${e.type}|${e.data?.at ?? ''}|${e.data?.name ?? ''}|${e.data?.style ?? ''}|${e.data?.colour ?? ''}|${e.data?.topLine ?? ''}|${e.data?.tradeLine ?? ''}|${e.data?.initials ?? ''}`;

const isHouseEvent = e => e && KNOWN.has(e.type) && e.data && typeof e.data === 'object' && !Array.isArray(e.data);

// What GET /account/events answered ([{ type, data, recordedAt }]) as this device keeps its own: [{ type, data, timestamp }]
export const fromAccount = list =>
  (Array.isArray(list) ? list : []).filter(isHouseEvent).map(e => ({ type: e.type, data: e.data, timestamp: e.data.at || e.recordedAt }));

const byMoment = (a, b) => String(a.data?.at ?? '').localeCompare(String(b.data?.at ?? ''));

// The events of this device and of the account together, each once, in the order they were made (the fold is the house)
export function mergeHouseEvents(local, account) {
  const seen = new Map();
  for (const e of [...(local || []), ...(account || [])]) if (isHouseEvent(e) && !seen.has(houseKey(e))) seen.set(houseKey(e), e);
  return [...seen.values()].map((e, i) => ({ e, i })).sort((x, y) => byMoment(x.e, y.e) || x.i - y.i).map(x => x.e);
}

// What this device holds that the account lacks, oldest first, in uploads of up to 20 (deeds first, amendments in uploads of their own).
// An event the account would refuse (over 4 KB) is left out, so it cannot hold up the others.
export function missingOnAccount(local, account) {
  const has = new Set((account || []).filter(isHouseEvent).map(houseKey));
  const missing = (local || []).filter(e => isHouseEvent(e) && !has.has(houseKey(e)) && new TextEncoder().encode(JSON.stringify(e.data)).length <= MAX_EVENT_BYTES)
    .map(e => ({ type: e.type, data: e.data })).sort(byMoment);
  const batches = [];
  for (const group of [missing.filter(e => e.type === DEED), missing.filter(e => e.type !== DEED)])
    for (let i = 0; i < group.length; i += MAX_PER_CALL) batches.push(group.slice(i, i + MAX_PER_CALL));
  return batches;
}
