// ===========================================
// STICKY DESCRIPTIONS - the description box on a sticky's ⋮ menu (called by elementMenu/sheet.js when the menu opens)
// It reads the book only through Sticky Description Field and draws from stickyDescriptions.parts.js; here are its taps:
// the words are saved when the box is left (one undo step), and the count follows the typing.
// ===========================================

import { render } from '../../ui/feed.js';
import { showToast } from '../../ui/toast.js';
import { stickyDescriptionField } from './stickyDescriptionField.read.js';
import { stickyDescriptionFieldPart } from './stickyDescriptions.parts.js';
import { describeSticky } from './stickyDescriptions.command.js';
import { MAX_LENGTH } from './stickyDescriptions.rules.js';

// container: the menu's options; book: the book as the menu just projected it
export function mountDescriptionField(container, book, elementId) {
  const view = stickyDescriptionField(book, elementId);
  if (!container || !view) return;
  container.insertAdjacentHTML('afterbegin', stickyDescriptionFieldPart(view));
  const box = document.getElementById('emDescription');
  const count = document.getElementById('emDescriptionCount');
  if (!box) return;
  box.oninput = () => { count.textContent = `${box.value.length} of ${MAX_LENGTH}`; };
  box.onchange = () => {
    const why = describeSticky(elementId, box.value);
    if (why && !/^It (already says that|has no description)/.test(why)) { showToast(why); return; }
    if (!why) { render(); showToast(box.value.trim() ? 'Described' : 'Description cleared'); }
  };
}
