// Runs `kaal-hosts github-app create-tag` against the fake GitHub, through the public command only.
import { spawn } from 'node:child_process';
import { generateKeyPairSync } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const command = fileURLToPath(new URL('../../13-source/kaal-hosts.ts', import.meta.url));
export const declared = fileURLToPath(new URL('./declared/', import.meta.url));
export const pem = generateKeyPairSync('rsa', { modulusLength: 2048 }).privateKey.export({ type: 'pkcs8', format: 'pem' }).toString();
export const pattern = 'refs/tags/@kaihacksai/kaal-*@*';
export const tag = '@kaihacksai/kaal-boots@0.0.1-rc.0';
export const sha = '0123456789abcdef0123456789abcdef01234567';

export type Run = { status: number | null; stdout: string; stderr: string; result: any };

export function run(argv: string[], env: Record<string, string> = {}): Promise<Run> {
  return new Promise((ok) => {
    const child = spawn(process.execPath, [command, ...argv], { env: { ...process.env, ...env } });
    let stdout = '', stderr = '';
    child.stdout.on('data', (c) => (stdout += c));
    child.stderr.on('data', (c) => (stderr += c));
    child.on('close', (status) => { let result: any; try { result = JSON.parse(stdout); } catch { /* help text or nothing */ } ok({ status, stdout, stderr, result }); });
  });
}

export const codes = (r: Run): string[] => (r.result?.diagnostics ?? []).map((d: { code: string }) => d.code);

export function createTag(origin: string, args: { tag?: string; app?: string; key?: string | null; productionKey?: string; pattern?: string } = {}): Promise<Run> {
  const argv = ['github-app', 'create-tag', args.tag ?? tag, '--app', args.app ?? 'publisher', '--sha', sha, '--repo', 'o/r', '--pattern', args.pattern ?? pattern, '--declarations', declared, '--api', origin];
  // A test origin gets the test-only key (KAAL_APP_KEY_TEST). The production key (KAAL_APP_KEY) is set only when a Case sets it on purpose.
  return run(argv, { KAAL_APP_KEY_TEST: args.key === null ? '' : (args.key ?? pem), KAAL_APP_KEY: args.productionKey ?? '' });
}
