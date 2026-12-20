// FLOW SCRUBBER - the scrub_flow agent tool (feature: flow-scrubber): a read model along a flow, step by step as text. Looking only.
// The reply is the view Flow Scrub Reply.
import { flowScrubReply } from './flowScrubReply.read.js';

export const flowScrubberTools = ({ state }) => [
  { name: 'scrub_flow',
    short: 'Step a read model along a flow: the events the flow records, the read model after each, whether the examples agree, what is left out. Looking only.',   // what tools/list shows; the description is the full notes (introduce {topic})
    shortParams: { readModel: 'The read model\'s name', flow: 'The flow\'s name (default: main)' },
    description: 'Scrub a read model along a flow: the events the flow records in the order it passes its slices (each Do / Auto slice\'s main scenario, its first ★ one, gives its Then event with its values), and the read model after each ("My order along main: 2 events.", "0. (nothing yet)", "1. Order placed {orderId: o1, address: Storgatan 1} → address: Storgatan 1, orderId: o1"). The events a view\'s own scenario starts from that nothing records (a menu\'s pizzas) come first as step 0. Ends with the fields no event in the flow gives, "The examples agree." or where an example differs between steps (orderId: o1 in A, o2 in B), and "Nothing left out." or the slices with no ★ scenario. Records nothing. Refused: a read model with no view slice, a flow that does not pass it (the reply lists the ones that do).',
    inputSchema: { type: 'object', properties: { readModel: { type: 'string' }, flow: { type: 'string' } }, required: ['readModel'] },   // its own schema objects: the shared string schema must not take this tool's notes
    run: ({ readModel, flow }) => {
      const r = flowScrubReply(state(), readModel, flow);
      if (r.refused) throw new Error(r.refused);
      return r.lines.join('\n');
    } }
];
