// CHECKOUT LOG - who this tab is, as every write and loan says it (feature: checkout-log). The label is the device's own name
// (what it signed in with); the session is an opaque id of this tab. The server cleans and caps both.
import { deviceLabel } from '../sync/deviceName.js';

const KEY = 'eventbook_tab';
let tab = null;

export function tabSession() {
  if (tab) return tab;
  try { tab = sessionStorage.getItem(KEY); } catch (e) { /* none */ }
  if (!tab) {
    tab = 't_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
    try { sessionStorage.setItem(KEY, tab); } catch (e) { /* this load only */ }
  }
  return tab;
}

export const writerIdentity = () => ({ label: deviceLabel(typeof navigator === 'undefined' ? '' : navigator.userAgent), session: tabSession() });

// The calls that write to a book or its loan: POST /models/<id>/events, /checkout, /takeover, /checkin
export const isWriteCall = (method, path) => method === 'POST' && /^\/models\/[^/]+\/(events|checkout|takeover|checkin)$/.test(String(path).split('?')[0]);

// A call's body with who is making it (a body that has none yet gets one)
export const withWriter = (method, path, body) => isWriteCall(method, path) ? { ...(body || {}), ...writerIdentity() } : body;
