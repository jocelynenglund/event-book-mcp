// ===========================================
// PERF - named stopwatches for the page's first draw (read with performance.getEntriesByType('measure'), or ?perf in the console)
// Nothing here changes what the app does: a mark or a timed call that cannot fail the caller.
// ===========================================

export const mark = name => { try { performance.mark(name); } catch (e) { /* no timing here */ } };

// Run fn and record how long it took as a measure called `name`; hands back what fn gave
export function timed(name, fn) {
  const start = typeof performance !== 'undefined' ? performance.now() : 0;
  try { return fn(); } finally {
    try { performance.measure(name, { start, end: performance.now() }); } catch (e) { /* no timing here */ }
  }
}
