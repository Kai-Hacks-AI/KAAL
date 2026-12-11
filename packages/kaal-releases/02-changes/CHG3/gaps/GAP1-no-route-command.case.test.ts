/*---
id: TC6
guid: 607902e0-032a-43a1-ad2d-73eb1e30fca9
verifies: [a81b5a37-5424-41fa-9d11-3345c6673ccc]
---*/
// Change Case of CHG3 (dies with the Change): kaal-releases has a `route` command that answers whether a delivery (from, into, paths) fits the route declared by the nearest
// <folder>/.kaal/config/release.conf under a main checkout; reserved steps are exclusive on both hops; nested configs only tighten; an unconfigured path is ungoverned but cannot use a reserved step; the result follows the SHARES contract. Imports nothing outside node:*. RED until the DO.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';

const cli = join(import.meta.dirname, '..', '..', '..', 'dist', 'skills', 'kaal-releases', 'scripts', 'kaal-releases.js');

/** A main checkout with the given files (path -> content). */
function main(files: Record<string, string>): string {
  const root = mkdtempSync(join(tmpdir(), 'route-'));
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  }
  return root;
}
const conf = '.github/.kaal/config/release.conf';
function route(root: string, from: string, into: string, paths: string[]) {
  const r = spawnSync('node', [cli, 'route', '--root', root, '--from', from, '--into', into, ...paths], { encoding: 'utf8' });
  return { status: r.status, result: r.stdout.trim() ? JSON.parse(r.stdout) : undefined, err: r.stderr };
}
function assertOutcome(r: ReturnType<typeof route>, outcome: 'PASS' | 'FAIL' | 'UNKNOWN', exit: number) {
  assert.equal(r.status, exit, r.err);
  assert.equal(r.result.schema, 'kaal-shares/result@1');
  assert.equal(r.result.outcome, outcome);
}

test('GAP1: a governed path fits only its own hop; the refused paths are listed', () => {
  const root = main({ [conf]: '# wire only\nany -> wire/* -> main\n' });
  assertOutcome(route(root, 'wire/x', 'main', ['.github/workflows/a.yml']), 'PASS', 0);
  assertOutcome(route(root, 'kaal/x', 'wire/x', ['.github/workflows/a.yml']), 'PASS', 0);
  const mixed = route(root, 'wire/x', 'main', ['.github/workflows/a.yml', 'packages/p/file.ts']);
  assertOutcome(mixed, 'FAIL', 1);
  assert.match(JSON.stringify(mixed.result.detail), /packages\/p\/file\.ts/);
  const direct = route(root, 'kaal/x', 'main', ['.github/workflows/a.yml']);
  assertOutcome(direct, 'FAIL', 1);
  assert.match(JSON.stringify(direct.result.detail), /\.github\/workflows\/a\.yml/);
});

test('GAP1: reserved steps are exclusive on both hops; an ungoverned path cannot use them', () => {
  const root = main({ [conf]: 'any -> wire/* -> main\n' });
  for (const [from, into] of [['kaal/x', 'wire/x'], ['wire/x', 'main']]) {
    const r = route(root, from, into, ['packages/p/file.ts']);
    assertOutcome(r, 'FAIL', 1);
    assert.match(JSON.stringify(r.result.detail), /packages\/p\/file\.ts/);
  }
  assertOutcome(route(root, 'kaal/x', 'main', ['packages/p/file.ts']), 'PASS', 0);
  assertOutcome(route(root, 'kaal/x', 'feature/y', ['packages/p/file.ts']), 'PASS', 0);
});

test('GAP1: a reserved step of one route is refused to a path of another route', () => {
  const root = main({ [conf]: 'any -> wire/* -> main\n', 'docs/.kaal/config/release.conf': 'any -> docs/* -> main\n' });
  assertOutcome(route(root, 'docs/x', 'main', ['docs/a.md']), 'PASS', 0);
  assertOutcome(route(root, 'wire/x', 'main', ['docs/a.md']), 'FAIL', 1);
  assertOutcome(route(root, 'wire/x', 'main', ['.github/a.yml', 'docs/a.md']), 'FAIL', 1);
});

test('GAP1: a nested config may tighten its ancestor but never weaken it', () => {
  const tight = main({ [conf]: 'any -> wire/* -> main\n', '.github/deep/.kaal/config/release.conf': 'any -> wire/* -> verify/* -> main\n' });
  assertOutcome(route(tight, 'wire/x', 'verify/y', ['.github/deep/f.yml']), 'PASS', 0);
  assertOutcome(route(tight, 'wire/x', 'main', ['.github/deep/f.yml']), 'FAIL', 1);
  assertOutcome(route(tight, 'wire/x', 'main', ['.github/f.yml']), 'PASS', 0);
  const weak = main({ [conf]: 'any -> wire/* -> main\n', '.github/deep/.kaal/config/release.conf': 'any -> main\n' });
  const r = route(weak, 'kaal/x', 'main', ['.github/deep/f.yml']);
  assertOutcome(r, 'UNKNOWN', 2);
  assert.match(JSON.stringify(r.result), /\.github\/deep/);
});

test('GAP1: an unreadable config or no path is UNKNOWN, never a pass', () => {
  assertOutcome(route(main({ [conf]: 'any wire\n' }), 'wire/x', 'main', ['.github/a.yml']), 'UNKNOWN', 2);
  assertOutcome(route(main({}), 'wire/x', 'main', []), 'UNKNOWN', 2);
});
