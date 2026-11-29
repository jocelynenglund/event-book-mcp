// ===========================================
// HOUSE - the account stream's client: the house follows the signed-in account across devices. (feature: house, see README.md)
// GET /account/events reads the account's house events; POST /account/events adds events to them. Signed out, with a reviewer's account,
// offline or against a server that doesn't have the stream yet (404): nothing happens and nothing is said, the house stays on this device.
// ===========================================

import { api, account, isReviewerAccount } from '../sync/client.js';
import { houseEvents, replaceHouseEvents } from './house.command.js';
import { fromAccount, mergeHouseEvents, missingOnAccount } from './house.sync.rules.js';

const signedIn = () => !!account()?.token && !isReviewerAccount();

async function readAccount() {
  try { return await api('GET', '/account/events'); } catch (e) { return null; }
}

async function writeAccount(events) {
  try { await api('POST', '/account/events', { events }); return true; } catch (e) { return false; }
}

// Reads the account's house, puts it together with this device's (each signing once, in order) and uploads what the account lacks:
// the first time a device signs in, its own house goes up. Resolves to true when this device's house changed.
export async function syncHouse() {
  if (!signedIn()) return false;
  const answer = await readAccount();
  if (!Array.isArray(answer)) return false;   // not reached, or the server has no account stream yet
  const remote = fromAccount(answer);
  const local = houseEvents();
  const merged = mergeHouseEvents(local, remote);
  let changed = false;
  if (JSON.stringify(merged) !== JSON.stringify(local)) { replaceHouseEvents(merged); changed = true; }
  for (const batch of missingOnAccount(local, remote)) if (!await writeAccount(batch)) break;   // what did not go up goes next time
  return changed;
}

// A deed just signed on this device goes to the account too (offline or not reached: the next sync takes it)
export async function pushHouse(event) {
  if (!signedIn() || !event) return false;
  return writeAccount([{ type: event.type, data: event.data }]);
}
