/*---
id: TC9
guid: c5a0993e-b4db-4b93-8ed0-2407956ea70b
verifies: [66c48a5b-4b71-42f9-9873-cdabc3a93ae3]
---*/
// Permanent requirement Case: the three scripts together select exactly the files plain `node --test` discovers, each once. The real scripts are run with a name pattern that
// matches no test, so each one selects its files, lists them and runs no test body (no recursion). Imports nothing outside node:*.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const pkg = join(import.meta.dirname, '..');
const { NODE_TEST_CONTEXT: _context, ...env } = process.env;
const NONE = '--test-name-pattern=(?!)';
const listed = (out: string): string[] => [...out.matchAll(/^(?:not )?ok \d+ - (.+?)(?: # .*)?$/gm)].map((m) => m[1].replaceAll('\\', '/')).sort();

function select(args: string[], command: string[]): { files: string[]; status: number | null; stderr: string } {
  const r = spawnSync(command[0], [...command.slice(1), ...args], { cwd: pkg, encoding: 'utf8', env, maxBuffer: 64 * 1024 * 1024, shell: process.platform === 'win32' });
  return { files: listed(r.stdout ?? ''), status: r.status, stderr: r.stderr ?? '' };
}

test('TC9: test:source, test:changes and test:releases together select every file plain node --test discovers, each exactly once', () => {
  const scripts = (JSON.parse(readFileSync(join(pkg, 'package.json'), 'utf8')) as { scripts?: Record<string, string> }).scripts ?? {};
  for (const name of ['test:source', 'test:changes', 'test:releases']) assert.ok(scripts[name], `package.json declares no ${name}`);
  const plain = select([NONE, '--test-reporter=tap'], [process.execPath, '--test']);
  assert.ok(plain.files.length > 0, 'plain discovery found no test file');
  const picked = {
    source: select(['--', NONE, '--test-reporter=tap'], ['npm', 'run', '-s', 'test:source']),
    changes: select(['--', NONE, '--test-reporter=tap'], ['npm', 'run', '-s', 'test:changes']),
    releases: select(['--', NONE, '--test-reporter=tap'], ['npm', 'run', '-s', 'test:releases']),
  };
  for (const [name, p] of Object.entries(picked)) assert.equal(p.status, 0, `test:${name} did not finish: ${p.stderr}`);
  const all = [...picked.source.files, ...picked.changes.files, ...picked.releases.files].sort();
  assert.deepEqual(all, plain.files, 'the scripts together select exactly the files plain discovery finds, each once');
  assert.equal(new Set(all).size, all.length, 'no file is selected by two scripts');
  assert.ok(picked.changes.files.every((f) => f.startsWith('02-changes/')), 'test:changes selects only files under 02-changes');
  assert.ok(picked.releases.files.every((f) => f.startsWith('02-releases/')), 'test:releases selects only files under 02-releases');
  assert.ok(picked.source.files.every((f) => !f.startsWith('02-changes/') && !f.startsWith('02-releases/')), 'test:source selects none of those');
  assert.ok(picked.source.files.length > 0 && picked.releases.files.length > 0 && picked.changes.files.length > 0, 'each scope holds at least one file in this package');
});
