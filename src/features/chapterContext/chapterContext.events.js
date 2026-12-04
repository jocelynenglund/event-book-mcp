// The events of the Chapter Context feature (this folder is the feature: see README.md)
export const ChapterContextEvents = {
  ChapterContextSet: 'ChapterContextSet',           // a chapter is put in a context (a system or module) { chapterId, context }; context "" takes it out
  ContextMarkedExternal: 'ContextMarkedExternal',   // the context is a system we do not build: every chapter in it is modelled to see what happens { context }
  ContextMarkedInternal: 'ContextMarkedInternal'    // the context is ours again { context }
};
