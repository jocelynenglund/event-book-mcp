// ===========================================
// BORING MODE - the quiet home page (feature: boring-mode, see README.md)
// Composes the page from its parts, each drawn from its own view; it reads no book itself. Same arguments as the playful page
// (home.screen.js): books, screen, ui, pub, donations, retire, now. The same views of the home page feed it (desk, proof sheet,
// print runs, printing log, press, tray), each shaped for its quiet component by a view of its own.
// ===========================================

import { libraryTags } from '../library/rowView.js';
import { retiredShelfBox } from '../retire/retire.parts.js';
import { libraryReferenceShelf } from '../library/rowView.js';
import { homeFilter } from '../home/home.state.js'; // feature: home
import { onYourDesk } from '../home/onYourDesk.read.js';
import { proofSheet } from '../home/proofSheet.read.js';
import { printRuns } from '../home/printRuns.read.js';
import { printingLog } from '../home/printingLog.read.js';
import { onThePress } from '../home/onThePress.read.js';
import { editorsTray } from '../home/editorsTray.read.js';
import { shelfFilter } from '../home/shelfFilter.read.js';
import { homeShelfFilter } from '../home/home.parts.js';
import { quietRecent } from './quietRecent.read.js';
import { quietSearch } from './quietSearch.read.js';
import { quietStats } from './quietStats.read.js';
import { quietProjects } from './quietProjects.read.js';
import { quietActivity } from './quietActivity.read.js';
import { quietInProgress } from './quietInProgress.read.js';
import { quietTodo } from './quietTodo.read.js';
import { quietShelves } from './quietShelves.read.js';
import { quietSearchPart, quietRecentPart, quietStatsPart, quietProjectsPart, quietActivityPart, quietInProgressPart, quietTodoPart, quietShelvesPart } from './quiet.parts.js';
import { ensureQuietStyles } from './quiet.styles.js';

export function quietHomePage({ books, screen, ui, pub = null, donations = 0, retire = null, where = {}, now = new Date() }) {
  ensureQuietStyles();
  const f = homeFilter(); // feature: home
  const loans = Object.fromEntries(screen.books.map(b => [b.id, { status: b.status, device: b.device }]));
  const all = f.pick === 'all';
  return `<div class="home quiet" data-home data-look="boring">
    <div class="home-sign-slot" data-slot="house-sign" data-look="boring"></div><!-- feature: house -->
    ${quietSearchPart(quietSearch())}
    ${quietRecentPart(quietRecent(onYourDesk(books, { loans, now, expanded: f.deskAll })))}
    <section class="qt-week" id="homeWeek" aria-label="This week">
      ${quietStatsPart(quietStats(proofSheet(books, { now })))}
      <div class="qt-week-grid">
        <div class="qt-week-main">
          ${quietProjectsPart(quietProjects(printRuns(books, { now })))}
          <div class="qt-cols">
            ${quietInProgressPart(quietInProgress(onThePress(books, { loans, now })))}
            <div id="quietTodoSlot">${quietTodoPart(quietTodo(editorsTray(books, { donations, now, retire })))}</div>
          </div>
        </div>
        <div class="qt-week-side">${quietActivityPart(quietActivity(printingLog(books, { now })))}</div>
      </div>
    </section>
    <section class="home-shelves qt-shelf-area" aria-label="Bookshelves">
      <div class="qt-bar"><h2>Bookshelves</h2></div>
      ${homeShelfFilter(shelfFilter(screen.chips, { pick: f.pick, project: f.projectName || f.project, tags: screen.tags, tagsOpen: f.tagsOpen }))}
      ${f.tagsOpen || screen.tag ? libraryTags(screen.tags) : ''}
      ${quietShelvesPart(quietShelves(screen, books, { pick: f.pick, pub, where, now }))}
      ${all && pub?.extra ? `<div class="qt-public-extra">${pub.extra}</div>` : ''}<!-- feature: public-library -->
      ${all ? retiredShelfBox(screen.retired, ui) : ''}
      ${all ? '<div id="syMissing"></div>' : ''}
      ${screen.reference.count && (all || f.pick === 'reference') ? libraryReferenceShelf(screen.reference, ui) : ''}
    </section>
  </div>`;
}
