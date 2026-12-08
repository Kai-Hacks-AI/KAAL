// The test files the node runner discovers in the current folder (what plain `node --test` runs), and the split of them by folder (CHG9 Amendment 5, a temporary bridge).
// Discovery is the runner's own: with a name pattern that matches no test, it loads every file it would run and reports each one, so the list is never our own guess at its rules.
import { spawnSync } from 'node:child_process';

const { NODE_TEST_CONTEXT: _context, ...env } = process.env;

// The Cases of a Change (its gaps and its blocks) are the Change's own evidence, judged at promotion; they run in `test:changes`, everything else in `test:source`.
export const inChanges = (file: string): boolean => file.replaceAll('\\', '/').split('/').some((part) => part === 'gaps' || part === 'blocks');

export function discover(cwd: string): { files: string[]; complete: boolean } {
  const done = spawnSync(process.execPath, ['--test', '--test-name-pattern=(?!)', '--test-reporter=tap'], { cwd, encoding: 'utf8', env, maxBuffer: 64 * 1024 * 1024 });
  const out = done.stdout ?? '';
  const files = [...out.matchAll(/^(?:not )?ok \d+ - (.+?)(?: # .*)?$/gm)].map((m) => m[1]);
  return { files, complete: /^# tests \d+$/m.test(out) && !done.error };
}

// `node --test <files>` with the arguments of the caller first. Never called with no file: the runner would then discover everything.
export function runTests(files: string[], args: string[], cwd: string): number {
  const done = spawnSync(process.execPath, ['--test', ...args, ...files], { cwd, stdio: 'inherit', env });
  return done.status ?? 2;
}
