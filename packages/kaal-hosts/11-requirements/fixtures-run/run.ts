// Calls the library function `runCommand` through the public library only. The command line is built from the node that runs the Case and fixture scripts.
import { fileURLToPath } from 'node:url';
import { runCommand } from '@kaihacksai/kaal-hosts';

export const folder = fileURLToPath(new URL('./', import.meta.url));
const quote = (s: string) => `"${s}"`;
export const node = quote(process.execPath);
export const script = (name: string) => quote(fileURLToPath(new URL(`./${name}`, import.meta.url)));

export async function hostsRun(line: string, cwd = folder) {
  return { report: await runCommand({ commandLine: line, cwd }) };
}
