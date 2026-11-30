// ===========================================
// SCREEN PICTURES - Picture Count (SV): how many pictures a book holds, for the sheets that put a book in the public library (they say the
// public copy leaves pictures out when there are any). id: a book on this device. -> a number.
// ===========================================

import { bookState } from '../../core/projections.js';
import { pictureCount } from './screenPictures.rules.js';

export const pictureCountOf = id => pictureCount(bookState(id));
