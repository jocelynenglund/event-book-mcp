// ===========================================
// HOUSE - the commands and where the house is kept (feature: house, see README.md)
// SC: Establish House, Rehang Sign, Rename House, Change Sign Wording
// The house belongs to the library, not to a book, so its events are a short log of their own on this device,
// like the shelves' (library/propUp.js): the deed and its amendments, folded into the house (house.rules.js). This is the device's copy:
// signed in, the house also follows the account (accountStream.js reads the account's and keeps what it finds here as the offline cache).
// ===========================================

import { decideEstablishHouse, decideRehangSign, decideRenameHouse, decideChangeSignWording, currentHouse, HouseEventTypes } from './house.rules.js';

export const HOUSE_EVENTS_KEY = 'eventpad_house_events';
const MAX_LOG = 200;

export function houseEvents() {
  try { return JSON.parse(localStorage.getItem(HOUSE_EVENTS_KEY) || '[]'); } catch (e) { return []; }
}

export const theHouse = () => currentHouse(houseEvents());

// A long log keeps its newest events, and always the first deed (the house folds from it)
const trimmed = log => {
  if (log.length <= MAX_LOG) return log;
  const first = log.find(e => e.type === HouseEventTypes.HouseEstablished);
  const rest = log.slice(-(MAX_LOG - 1));
  return first && !rest.includes(first) ? [first, ...rest] : log.slice(-MAX_LOG);
};

// Recorded (null), or why not
function record(decision) {
  if (decision.refused) return decision.refused;
  const log = trimmed([...houseEvents(), { ...decision.event, timestamp: decision.event.data.at }]);
  try { localStorage.setItem(HOUSE_EVENTS_KEY, JSON.stringify(log)); } catch (e) { return 'Not saved: this device is out of room'; }
  return null;
}

const stamped = input => ({ at: new Date().toISOString(), ...input });
export const establishHouse = input => record(decideEstablishHouse(houseEvents(), stamped(input)));
export const rehangSign = input => record(decideRehangSign(houseEvents(), stamped(input)));
export const renameHouse = input => record(decideRenameHouse(houseEvents(), stamped(input)));
export const changeSignWording = input => record(decideChangeSignWording(houseEvents(), stamped(input)));

// This device's copy as the account's events and its own have been put together (accountStream.js)
export function replaceHouseEvents(events) {
  try { localStorage.setItem(HOUSE_EVENTS_KEY, JSON.stringify(trimmed(events || []))); } catch (e) { /* out of room: the account has them */ }
}
