// Runs `kaal-hosts destination read|retrieve` against a fake registry, through the public command only.
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const command = fileURLToPath(new URL('../../13-source/kaal-hosts.ts', import.meta.url));
export const name = '@kaihacksai/kaal-boots';
export const version = '0.0.1-rc.0';
export const bytes = Buffer.from('the exact tarball bytes');
export const integrityOf = (b: Buffer) => `sha512-${createHash('sha512').update(b).digest('base64')}`;

export type Run = { status: number | null; stdout: string; stderr: string; result: any };

export function hosts(argv: string[]): Promise<Run> {
  return new Promise((ok) => {
    const child = spawn(process.execPath, [command, ...argv]);
    let stdout = '', stderr = '';
    child.stdout.on('data', (c) => (stdout += c));
    child.stderr.on('data', (c) => (stderr += c));
    child.on('close', (status) => { let result: any; try { result = JSON.parse(stdout); } catch { /* help text or nothing */ } ok({ status, stdout, stderr, result }); });
  });
}

export const read = (origin: string, n = name, v = version) => hosts(['destination', 'read', 'npmjs', n, v, '--registry', origin]);
export const retrieve = (origin: string, out: string, n = name, v = version) => hosts(['destination', 'retrieve', 'npmjs', n, v, '--registry', origin, '--out', out]);
export const codes = (r: Run): string[] => (r.result?.diagnostics ?? []).map((d: { code: string }) => d.code);
