// ===========================================
// HOUSE - the command and where the house is kept (feature: house, see README.md)
// SC: Establish House
// The house belongs to the library, not to a book, so its events are a short log of their own on this device,
// like the shelves' (library/propUp.js): HouseEstablished, newest wins. This is the device's copy: signed in, the house also follows the
// account (accountStream.js reads the account's and keeps what it finds here as the offline cache).
// ===========================================

import { decideEstablishHouse, currentHouse } from './house.rules.js';

export const HOUSE_EVENTS_KEY = 'eventpad_house_events';
const MAX_LOG = 50;

export function houseEvents() {
  try { return JSON.parse(localStorage.getItem(HOUSE_EVENTS_KEY) || '[]'); } catch (e) { return []; }
}

export const theHouse = () => currentHouse(houseEvents());

// Recorded (null), or why not. A long log keeps its newest events.
export function establishHouse(input) {
  const decision = decideEstablishHouse(houseEvents(), { at: new Date().toISOString(), ...input });
  if (decision.refused) return decision.refused;
  const log = [...houseEvents(), { ...decision.event, timestamp: decision.event.data.at }].slice(-MAX_LOG);
  try { localStorage.setItem(HOUSE_EVENTS_KEY, JSON.stringify(log)); } catch (e) { return 'Not saved: this device is out of room'; }
  return null;
}

// This device's copy as the account's events and its own have been put together (accountStream.js), newest 50 kept
export function replaceHouseEvents(events) {
  try { localStorage.setItem(HOUSE_EVENTS_KEY, JSON.stringify((events || []).slice(-MAX_LOG))); } catch (e) { /* out of room: the account has them */ }
}
