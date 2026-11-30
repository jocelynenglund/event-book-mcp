// ===========================================
// HOME - the taps of the home page (feature: home, see README.md)
// homeTap(el, action, { render, books, after }) -> true when the tap was the home page's.
//   render: draw the Bookshelves again; books: the books on this device now ([{ id, updatedAt, events, state? }]);
//   after: what to do once a shelf opened or closed (the rows of books stand on their ledges again).
// ===========================================

import { openBoardSheet } from '../board/sheets/shared.js';
import { setHomeFilter, homeFilter, weekOpen, setWeekOpen } from './home.state.js';
import { weekToggle } from './weekToggle.read.js';
import { trayList } from './trayList.read.js';
import { homeWeekToggle, homeTrayList } from './home.parts.js';
import { goToWork } from './trayGo.js';
import { retireCounts } from './retireCheck.js';

export function homeTap(t, a, { render, books, after = () => {} }) {
  if (a === 'desk-all') { setHomeFilter({ deskAll: !homeFilter().deskAll }); render(); }
  else if (a === 'shelf-filter') { setHomeFilter({ pick: t.dataset.filter }); render(); }
  else if (a === 'tags-toggle') { setHomeFilter({ tagsOpen: !homeFilter().tagsOpen }); render(); }
  else if (a === 'project') { setHomeFilter({ project: t.dataset.project, projectName: t.dataset.projectName || t.dataset.project, pick: 'all' }); render(); window.scrollTo?.({ top: document.querySelector('.home-shelves')?.offsetTop ?? 0, behavior: 'smooth' }); }
  else if (a === 'project-clear') { setHomeFilter({ project: null, projectName: null }); render(); }
  else if (a === 'tray') { const all = books(); openBoardSheet(homeTrayList(trayList(all, t.dataset.slip, { retire: retireCounts(all) }))); }
  else if (a === 'tray-go') goToWork(t.dataset.slip, t.dataset.model);
  else if (a === 'week-toggle') {
    setWeekOpen(!weekOpen());
    document.getElementById('homeWeek')?.setAttribute('data-open', String(weekOpen()));
    t.outerHTML = homeWeekToggle(weekToggle({ open: weekOpen() }));
  }
  else if (a === 'show-all') {
    const body = document.querySelector(`[data-section-body="${t.dataset.section}"]`);
    if (!body) return true;
    const open = body.classList.toggle('hm-open');
    t.textContent = open ? 'Show fewer ←' : t.dataset.more;
    t.setAttribute('aria-expanded', String(open));
    after();
  }
  else return false;
  return true;
}
