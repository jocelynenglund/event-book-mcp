// ===========================================
// HOME - the home page of Event Book, the Bookshelves (feature: home, see README.md)
// Composes the page from its parts; it reads no book itself: every part is drawn from its own view. The page:
//   a slot for the house sign (the house feature fills it; above "This week" on a wide screen, the very top on a phone),
//   the title with "On your desk" (or "Start your first book" while there is no book with events),
//   "This week" (a proof sheet, print runs, the printing log, what is on the press, the editor's tray),
//   the filter, the shelves as narrow bookcases, the public library, the row for the books not on this device.
// books: [{ id, updatedAt, events, state? }]; screen: the Library Screen; ui: { foot, fit, folded }; pub: the public shelf or null;
// (On a wide screen the sign and This week come first in the page so the right column starts at the top; a phone's order is set in home.styles.js.)
// extras: { donations, samples, now }; the page's own device state comes from home.state.js.
// ===========================================

import { libraryHeader, libraryVelocity, libraryTags, librarySection, libraryShelf, libraryReferenceShelf } from '../library/rowView.js';
import { retiredShelfBox } from '../retire/retire.parts.js';
import { homeFilter, weekOpen } from './home.state.js';
import { summaryOf } from './bookSummary.js';
import { onYourDesk } from './onYourDesk.read.js';
import { proofSheet } from './proofSheet.read.js';
import { weekToggle } from './weekToggle.read.js';
import { printRuns } from './printRuns.read.js';
import { printingLog } from './printingLog.read.js';
import { onThePress } from './onThePress.read.js';
import { editorsTray } from './editorsTray.read.js';
import { shelfFilter } from './shelfFilter.read.js';
import { startFirstBook } from './startFirstBook.read.js';
import { firstSamples } from './firstSamples.read.js';
import { homeDesk, homeProofSheet, homeWeekToggle, homePrintRuns, homePrintingLog, homeOnThePress, homeEditorsTray, homeShelfFilter, homeStartFirstBook, homeFirstSamples } from './home.parts.js';
import { ensureHomeStyles } from './home.styles.js';
import { boringOn } from '../boringMode/boring.state.js'; // feature: boring-mode
import { quietHomePage } from '../boringMode/quiet.screen.js'; // feature: boring-mode
import { whereFacts } from '../sync/client.js'; // feature: boring-mode: where each kept book lives (the quiet tables' Where column)

const SHOW_ALL = 'Show all →';

export function homePage({ books, screen, ui, pub = null, donations = 0, samples = [], retire = null, now = new Date() }) {
  ensureHomeStyles();
  const f = homeFilter();
  const empty = !books.some(b => summaryOf(b).has);
  const loans = Object.fromEntries(screen.books.map(b => [b.id, { status: b.status, device: b.device }]));
  const open = weekOpen();
  if (!empty && boringOn()) return quietHomePage({ books, screen, ui, pub, donations, retire, where: whereFacts(), now }); // feature: boring-mode: the quiet look (a library with no book of its own keeps the welcome)

  // With nothing printed yet the right column is the public library, not a blank week
  const publicSection = pub && f.pick === 'all'
    ? librarySection({ ...pub.section, moreLabel: 'Browse →' }, ui, `${pub.body}${empty ? homeFirstSamples(firstSamples(samples)) : ''}`) : '';
  const week = empty ? `<section class="hm-publicblock" aria-label="Public library">${publicSection}<!-- feature: public-library --></section>`
    : `<section class="hm-week" id="homeWeek" data-open="${open}" aria-label="This week">
    ${homeProofSheet(proofSheet(books, { now }))}
    ${homePrintRuns(printRuns(books, { now }))}
    ${homePrintingLog(printingLog(books, { now }))}
    ${homeOnThePress(onThePress(books, { loans, now }))}
    ${homeEditorsTray(editorsTray(books, { donations, now, retire }))}
    ${homeWeekToggle(weekToggle({ open }))}
  </section>`;

  const top = `<div class="home-top">
    ${libraryHeader(screen)}
    ${libraryVelocity(screen.velocity)}
    ${empty ? homeStartFirstBook(startFirstBook(samples)) : homeDesk(onYourDesk(books, { loans, now, expanded: f.deskAll }), { expanded: f.deskAll })}
  </div>`;

  // The shelves the segment shows (a project narrows them all)
  const shows = key => f.pick === 'all' || f.pick === key;
  const shelf = s => librarySection({ ...s, moreLabel: SHOW_ALL }, ui);
  const own = screen.sections.find(s => s.key === 'drafts');
  const shelves = `<div class="home-shelves${empty ? ' home-empty' : ''}">
    ${empty ? '' : homeShelfFilter(shelfFilter(screen.chips, { pick: f.pick, project: f.projectName || f.project, tags: screen.tags, tagsOpen: f.tagsOpen }))}
    ${!empty && (f.tagsOpen || screen.tag) ? libraryTags(screen.tags) : ''}
    ${empty ? `${librarySection({ ...own, title: 'Your shelf', count: 0 }, ui)}${libraryShelf({ ...own, title: 'Your shelf', count: 0, recent: [], propped: [], standing: [], size: { kind: 'table', width: null } }, ui)}`
      : screen.sections.filter(s => shows(s.key === 'drafts' || s.key === 'published' ? s.key : 'all')).map(shelf).join('\n    ')}
    ${empty ? '' : publicSection}<!-- feature: public-library -->
    ${f.pick === 'all' ? retiredShelfBox(screen.retired, ui) : ''}
    ${f.pick === 'all' ? '<div id="syMissing"></div>' : ''}
    ${screen.reference.count && shows('reference') ? libraryReferenceShelf(screen.reference, ui) : ''}
  </div>`;

  return `<div class="home" data-home>
    <div class="home-sign-slot" data-slot="house-sign"></div><!-- feature: house -->
    ${week}
    ${top}
    ${shelves}
  </div>`;
}
