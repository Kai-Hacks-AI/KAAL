// The facts a Dispatcher decision reads, as the Cases build them (release/C227). Not a Case.
export const M1 = 'a'.repeat(40), M2 = 'b'.repeat(40), TIP = 'c'.repeat(40), TIP2 = 'd'.repeat(40);
export const candidate = (over = {}) => ({ collector: 'kaal/release/b', tip: TIP, order: 1, containsMain: false, sync: null, integration: null, ...over });
export const facts = (over = {}) => ({ main: M1, open: [], candidates: [candidate()], ...over });
export const sync = (over = {}) => ({ number: 7001, state: 'open', approved: false, conflicts: 'none', head: TIP2, ...over });
export const evidence = (over = {}) => ({ candidate: TIP, main: M1, verdict: 'PASS', ...over });
export async function next() { return (await import('../../05-src/promotion-raise/next.mjs')).decideNext; }
