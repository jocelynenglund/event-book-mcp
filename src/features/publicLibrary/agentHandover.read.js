// ===========================================
// PUBLIC LIBRARY - Agent Handover: what the "Hand it to your AI agent" sheet says and offers. (feature: public-library, see README.md)
// Every line that names the file format is marked, so removing that feature takes them out (and the card that opens this sheet).
// ===========================================

export const AGENT_SETUP_URL = 'https://github.com/jocelynenglund/event-book-mcp#readme';

// hasBook: the visitor has a book of their own to hand over (on a first visit they have not)
// -> { title, download: { label, enabled, note }, connect: { label, desc, href }, importIt: { label } }
export function agentHandover({ hasBook = false } = {}) {
  return {
    title: 'Hand it to your AI agent',
    download: { label: 'Download model.md', enabled: !!hasBook, note: hasBook ? '' : 'Start a book first, then hand it over' },   // feature: model-md
    connect: { label: 'Connect your agent', desc: 'Let an assistant read your books live, through the public tools.', href: AGENT_SETUP_URL },
    importIt: { label: 'Got a model.md from an agent? Import it' }   // feature: model-md
  };
}
