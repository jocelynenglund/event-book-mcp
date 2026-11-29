// ===========================================
// PUBLIC LIBRARY - First Visit Start: whether this is a first visit (nobody signed in, no book of their own: an untouched
// "Untitled model" does not count) and what it says: the pitch, the three ways to start (the third hands the book to an agent), the way to sign in.
// (feature: public-library, see README.md)
// ===========================================

// welcome: opened on purpose (About -> Welcome page, or ?welcome): someone with books gets a way back to their bookshelves, and no sign-in line once signed in.
// books: what is on this device, [{ id, events }] (events: how many it holds; none is untouched). signedIn: has an account here.
// -> { first, back, pitch, sub, seeOne, startOwn, choices: [{ key, title, desc }], signIn: { text, label } }
export function firstVisitStart({ books = [], signedIn = false, welcome = false } = {}) {
  const mine = books.filter(b => (b.events || 0) > 0);
  return {
    first: !signedIn && mine.length === 0,
    back: welcome && (signedIn || mine.length > 0) ? { label: 'Your bookshelves →' } : null,
    pitch: 'Plan software as a story of events — sketch it, model it, build it.',
    sub: 'Free, works offline, your books stay on this device until you choose to keep them in a library.',
    seeOne: 'See one first',
    startOwn: 'Start your own',
    choices: [
      { key: 'pad', title: 'Sketch on the Pad', desc: 'Drop sticky notes, then Make chapter.' },
      { key: 'board', title: 'Start on the Board', desc: 'Commands, events and views in a timeline.' },
      { key: 'agent', title: 'Hand it to your AI agent', desc: 'Export a model.md for any assistant, or connect it to read your books live.' }   // feature: model-md: this card goes with the model.md export and import
    ],
    signIn: signedIn ? null : { text: 'Already have a library?', label: 'Sign in' }
  };
}
