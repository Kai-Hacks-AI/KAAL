// Runs `kaal-hosts publisher create-tag` against the fake GitHub, through the public command only.
import { spawn } from 'node:child_process';
import { generateKeyPairSync } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const command = fileURLToPath(new URL('../../13-source/kaal-hosts.ts', import.meta.url));
export const declared = fileURLToPath(new URL('./declared/', import.meta.url));
export const pem = generateKeyPairSync('rsa', { modulusLength: 2048 }).privateKey.export({ type: 'pkcs8', format: 'pem' }).toString();
export const pattern = 'refs/tags/@kaihacksai/kaal-*@*';
export const tag = '@kaihacksai/kaal-boots@0.0.1-rc.0';
export const sha = '0123456789abcdef0123456789abcdef01234567';

export function createTag(origin: string, args: { tag?: string; key?: string | null; pattern?: string } = {}): Promise<{ status: number | null; stdout: string; stderr: string }> {
  const env = { ...process.env, KAAL_PUBLISHER_KEY: args.key === null ? '' : (args.key ?? pem) };
  const argv = [command, 'publisher', 'create-tag', args.tag ?? tag, '--sha', sha, '--repo', 'o/r', '--pattern', args.pattern ?? pattern, '--declarations', declared, '--api', origin];
  return new Promise((ok) => {
    const child = spawn(process.execPath, argv, { env });
    let stdout = '', stderr = '';
    child.stdout.on('data', (c) => (stdout += c));
    child.stderr.on('data', (c) => (stderr += c));
    child.on('close', (status) => ok({ status, stdout, stderr }));
  });
}
