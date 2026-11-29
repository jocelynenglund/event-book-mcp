// ===========================================
// PUBLIC LIBRARY - Welcome Page: the words under the start cards on the welcome page: how Event Book works in four steps,
// where your books live, why it exists, who made it. (These used to be in About.) (feature: public-library, see README.md)
// ===========================================

// -> { how: { title, steps: [{ key, title, desc }] }, stay: { title, lines }, writer: { title, html, origin }, madeBy: { text, label, href } }
export function welcomePage() {
  return {
    how: {
      title: 'How it works',
      steps: [
        { key: 'pad', title: 'Sketch on the Pad', desc: 'Drop sticky notes for what happens.' },
        { key: 'board', title: 'Model on the Board', desc: 'Commands, events and views in a timeline.' },
        { key: 'outline', title: 'Refine in the Outline', desc: 'Tell the journey step by step, with Given / When / Then.' },
        { key: 'build', title: 'Build with your agent', desc: 'Hand it the model as a file, or let it read your books live.' }
      ]
    },
    stay: {
      title: 'Your books stay yours',
      lines: [
        'Your bookshelves are the models on this device.',
        'A shelf you keep on the server (☁) is also in your library, so your other devices get it.',
        'A share link uploads a copy of that one model so others can open it.'
      ]
    },
    writer: {
      title: "A frustrated writer's notebook",
      html: "I'm a frustrated writer who ended up modeling software on the train. Writers argue about whether they're <b>plotters</b>, who outline the story first, or <b>pantsers</b>, who write by the seat of their pants and find it as they go. Modeling works the same way, so Event Book asks which you are: 📋 plotters start in the outline, 🌀 pantsers straight on the board. Either way your models end up on a bookshelf, one book per chapter.",
      origin: 'It began as eventPAD, for Personal Architecture Diagrams. A model written in chapters, kept on shelves and published in editions turned out to be a book, so now it’s Event Book.'
    },
    madeBy: { text: 'Made by Jocelyn Englund', label: 'itsybit.se', href: 'https://itsybit.se' }
  };
}
