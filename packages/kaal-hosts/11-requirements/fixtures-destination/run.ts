// Calls the library functions `readDestination` and `retrieveDestination` against a fake registry, through the public library only.
import { createHash } from 'node:crypto';
import { readDestination, retrieveDestination, Unreachable } from '@kaihacksai/kaal-hosts';

export const name = '@kaihacksai/kaal-boots';
export const version = '0.0.1-rc.0';
export const bytes = Buffer.from('the exact tarball bytes');
export const integrityOf = (b: Buffer) => `sha512-${createHash('sha512').update(b).digest('base64')}`;

// The outcome of the call, with 'ERROR' for an execution error (the library threw `Unreachable`).
export type Run = { outcome: 'PASS' | 'FAIL' | 'UNKNOWN' | 'ERROR'; diagnostics: { code: string; message: string }[]; detail?: any; text: string };

async function settle(call: () => Promise<{ outcome: 'PASS' | 'FAIL' | 'UNKNOWN'; diagnostics: { code: string; message: string }[]; detail?: unknown }>): Promise<Run> {
  try { const done = await call(); return { ...done, text: JSON.stringify(done) }; }
  catch (e) { if (!(e instanceof Unreachable)) throw e; return { outcome: 'ERROR', diagnostics: [], text: String(e.message) }; }
}

export const read = (origin: string, n = name, v = version) => settle(() => readDestination({ destination: 'npmjs', name: n, version: v, registry: origin }));
export const retrieve = (origin: string, out: string, n = name, v = version) => settle(() => retrieveDestination({ destination: 'npmjs', name: n, version: v, registry: origin, out }));
export const codes = (r: Run): string[] => r.diagnostics.map((d) => d.code);
