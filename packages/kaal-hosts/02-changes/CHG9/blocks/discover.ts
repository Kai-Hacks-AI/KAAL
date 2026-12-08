// The test files the node runner discovers in the current folder (what plain `node --test` runs), and the split of them by folder (CHG9 Amendment 5, a temporary bridge).
// Discovery is the runner's own: with a name pattern that matches no test, it loads every file it would run and reports each one, so the list is never our own guess at its rules.
import { spawnSync } from 'node:child_process';

const { NODE_TEST_CONTEXT: _context, ...env } = process.env;

// The Cases of a Change are the Change's own evidence, judged at promotion: the gap Cases (under a `gaps` folder) run in `test:changes`, the release blocks (under a
// `blocks` folder) in `test:releases`, everything else in `test:source`. Every file is in exactly one kind (a path under both is a gap). Later layouts change only this.
export type Kind = 'source' | 'changes' | 'releases';
export const kindOf = (file: string): Kind => {
  const parts = file.replaceAll('\\', '/').split('/');
  return parts.includes('gaps') ? 'changes' : parts.includes('blocks') ? 'releases' : 'source';
};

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

// What a `test:changes` or `test:releases` script does: run the files of its kind. An empty scope (no such file in the package) is said and is exit 0; a discovery that did
// not finish is exit 2, never a quiet pass.
export function runKind(kind: Exclude<Kind, 'source'>, script: string, noun: string, cwd: string, args: string[]): number {
  const found = discover(cwd);
  const files = found.files.filter((f) => kindOf(f) === kind);
  process.stderr.write(`${script}: ${files.length} test file(s) run, those of ${noun}; the others are run by the other scripts\n`);
  if (!found.complete) {
    process.stderr.write(`${script}: cannot tell: the runner did not finish discovering the test files\n`);
    return 2;
  }
  if (files.length === 0) {
    process.stderr.write(`${script}: no ${noun} in this package (an empty scope, not a failed discovery)\n`);
    return 0;
  }
  return runTests(files, args, cwd);
}
