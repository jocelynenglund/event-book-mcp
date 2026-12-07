// ===========================================
// HOME - the rules the home page's views share (feature: home, see README.md)
// Pure: books come in as [{ id, updatedAt, events, state? }] (the app's own, with a state per book when the app keeps one),
// the clock as `now`. Nothing here touches the device.
//   projectOf:   the app a book belongs to: the name before " · " ("Wishbook · plan" and "Wishbook · built" are Wishbook)
//   weekOf:      the calendar week (Monday to Sunday, local time) that holds `now`, and the one before it
//   activityFromEvents: what happened in a book, one entry each, from the events' own timestamps (nothing is guessed)
// ===========================================

import { projectState } from '../../core/projections.js';
import { isBuildBook } from '../buildVersions/rules.js';

const DAY = 86400000;

// A plan turned down stays on the shelf, set aside
export const rejectedPlan = state => !!state.rejected; // feature: reject-plan
export const projectOf = name => String(name || '').split(' · ')[0].trim() || 'Untitled model';
// Which words lead a desk cover: the big title and the small line under it (On your desk and boring mode's Recent share this).
// Only the names the app itself makes are taken apart: " · built", " · plan" and " · plan: <title>". Any other name keeps its first part big:
//   "Transit · built" -> Transit / built      "Barrio · plan" -> Barrio / plan
//   "Lantern · plan: Add a missed entry" -> Add a missed entry / Lantern · plan
//   "Shared expenses · from the public library · as of 1 Dec 2026" -> Shared expenses / from the public library · as of 1 Dec 2026
//   "Wishbook · Card payments" -> Wishbook / Card payments      "Notes" -> Notes / (nothing)
export function coverWords(name) {
  const full = String(name || '').trim() || 'Untitled model';
  const i = full.indexOf(' · ');
  if (i < 0) return { title: full, sub: '' };
  const app = full.slice(0, i).trim(), rest = full.slice(i + 3).trim();
  if (!app || !rest) return { title: full, sub: '' };
  if (rest === 'built' || rest === 'plan') return { title: app, sub: rest };
  const plan = /^plan:\s*(.+)$/i.exec(rest);
  if (plan) return { title: plan[1].trim(), sub: `${app} · plan` };
  return { title: app, sub: rest };
}
export const projectKey = name => projectOf(name).toLowerCase();

const startOfDay = d => new Date(d.getFullYear(), d.getMonth(), d.getDate());

// { start, end (exclusive), prevStart, days: [Date x7], label: "Nov 23 – 29" }
export function weekOf(now) {
  const today = startOfDay(now);
  const back = (today.getDay() + 6) % 7;
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate() - back);
  const at = n => new Date(start.getFullYear(), start.getMonth(), start.getDate() + n);
  const last = at(6);
  const month = d => d.toLocaleString('en-GB', { month: 'short' });
  const label = start.getMonth() === last.getMonth() ? `${month(start)} ${start.getDate()} – ${last.getDate()}` : `${month(start)} ${start.getDate()} – ${month(last)} ${last.getDate()}`;
  return { start: start.getTime(), end: at(7).getTime(), prevStart: at(-7).getTime(), days: Array.from({ length: 7 }, (_, i) => at(i)), label, today: today.getTime() };
}

// Which of the week's seven days a moment falls on (0 = Monday); -1 outside it
export const dayIndex = (week, ms) => {
  if (ms < week.start || ms >= week.end) return -1;
  return week.days.findIndex((d, i) => ms >= d.getTime() && (i === 6 || ms < week.days[i + 1].getTime()));
};

const REFINED = new Set(['SliceMarkedRefined', 'SliceMarkedReady']);
// A field given a source answers the question "where does this come from?"
const ANSWERED = new Set(['FieldMapped', 'FieldSourceAdded', 'FieldSetBySystem', 'FieldMarkedQuery', 'FieldMarkedEarlier']);

// Every dated happening in one book: [{ at (ms), kind, n, bookId, project, key, title, data }]
//   the plans' work: sketched, refined, scenario, answered, published (an edition the owner published)
//   the builds: built (the slices a build book's edition added: its SlicesBuilt log, the first edition not counted), buildPosted
//   moves for the log: retired, rejected, sentToPress, backFromPress
// (The views read these through the book's summary, features/home/bookSummary.js: activityOf there.)
export function activityFromEvents(b) {
  const out = [];
  const events = b.events || [];
  if (!events.length) return out;
  const state = b.state || projectState(events);
  const title = state.modelName || 'Untitled model';
  const project = projectOf(title), key = project.toLowerCase();
  const build = isBuildBook(events);
  const add = (e, kind, n = 1) => {
    const at = Date.parse((kind === 'built' || kind === 'buildPosted') ? (e.data?.at || e.timestamp) : e.timestamp);
    if (!isNaN(at)) out.push({ at, kind, n, bookId: b.id, project, key, title, data: e.data || {} });
  };
  for (const e of events) {
    const t = e.type;
    if (build) {
      if (t === 'SlicesBuilt' && e.data && !e.data.baseline && e.data.slices?.length) add(e, 'built', e.data.slices.length);
      else if (t === 'EditionPublished') add(e, 'buildPosted');
      continue;
    }
    if (t === 'SliceCreated') add(e, 'sketched');
    else if (REFINED.has(t)) add(e, 'refined');
    else if (t === 'ScenarioAdded') add(e, 'scenario');
    else if (ANSWERED.has(t)) add(e, 'answered');
    else if (t === 'EditionPublished') add(e, 'published');
    else if (t === 'PlanRetired') add(e, 'retired');
    else if (t === 'PlanRejected') add(e, 'rejected'); // feature: reject-plan
    else if (t === 'PlanSentToPress') add(e, 'sentToPress');
    else if (t === 'PlanCheckedInWithBuild') add(e, 'backFromPress');
  }
  return out;
}

// "just now", "12 min ago", "2h ago", "yesterday", "Friday", "3 Nov"
export function agoText(iso, now) {
  const at = Date.parse(iso || '');
  if (isNaN(at)) return '';
  const mins = Math.max(0, Math.round((now.getTime() - at) / 60000));
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins} min ago`;
  const days = Math.round((startOfDay(now) - startOfDay(new Date(at))) / DAY);
  if (days <= 0) return `${Math.round(mins / 60)}h ago`;
  if (days === 1) return 'yesterday';
  if (days < 7) return new Date(at).toLocaleString('en-GB', { weekday: 'long' });
  return new Date(at).toLocaleString('en-GB', { day: 'numeric', month: 'short' });
}

// The printing log's times: "14:02" today, "Yesterday 17:40", "Fri 16:30" this week, "3 Nov" before
export function logTime(ms, now) {
  const d = new Date(ms), hm = d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  const days = Math.round((startOfDay(now) - startOfDay(d)) / DAY);
  if (days <= 0) return hm;
  if (days === 1) return `Yesterday ${hm}`;
  if (days < 7) return `${d.toLocaleString('en-GB', { weekday: 'short' })} ${hm}`;
  return d.toLocaleString('en-GB', { day: 'numeric', month: 'short' });
}
