import { library, run } from '../../../11-requirements/support-contract.ts';

// Delta helpers for the gap Cases. A gap Case checks the one thing that differs between main and the target
// through the public interface, in its own assertion. It never runs a target Case.
export { library, run };
export const ok = { tool: 't', kind: 'deterministic', execution: 'COMPLETED' } as const;
