// SCREEN SELECT - The notation entries of its fields (pure data)
// What a pick-one, pick-many, hidden, required, optional and image field look like in a screen's text, with a real example the screen reader
// (screenSelect.rules.js) understands. Joined to the core screen notation in pad/screenNotation.rules.js, which the Pad guide and the screen editor's syntax help both read.

export const SCREEN_SELECT_NOTATION = [
  { key: 'pickOne', syntax: '(){Sizes}', example: '- size (){Sizes}', meaning: 'pick one from a view: drawn as a dropdown' },
  { key: 'pickMany', syntax: '[]{Guests}', example: '- guests []{Guests}', meaning: 'pick many from a view: drawn as a checkbox list' },
  { key: 'hidden', syntax: '<ownerid>', example: '- <ownerid>', meaning: 'a hidden field: carried into the command, never shown' },
  { key: 'required', syntax: 'email*', example: '- email*', meaning: 'a required field' },
  { key: 'optional', syntax: 'note?', example: '- note?', meaning: 'an optional field' },
  { key: 'image', syntax: '![photoUrl]', example: '![photoUrl]', meaning: 'a picture: the field holds an image URL' }
];
