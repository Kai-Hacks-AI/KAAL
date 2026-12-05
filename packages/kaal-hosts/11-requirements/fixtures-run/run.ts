// Runs `kaal-hosts run` through the public command only. The command line is built from the node that runs the Case and fixture scripts.
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

export const command = fileURLToPath(new URL('../../13-source/kaal-hosts.ts', import.meta.url));
export const folder = fileURLToPath(new URL('./', import.meta.url));
const quote = (s: string) => `"${s}"`;
export const node = quote(process.execPath);
export const script = (name: string) => quote(fileURLToPath(new URL(`./${name}`, import.meta.url)));

export function hostsRun(line: string, cwd = folder) {
  const r = spawnSync(process.execPath, [command, 'run', '--cwd', cwd, '--', line], { encoding: 'utf8' });
  let result: any; try { result = JSON.parse(r.stdout); } catch { /* not a result */ }
  return { status: r.status, stdout: r.stdout, stderr: r.stderr, result, report: result?.detail };
}
