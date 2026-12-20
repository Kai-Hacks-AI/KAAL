/*---
id: TC7
guid: d825c38d-2342-4769-a221-bd21c9dbeed2
verifies: [34c6fd5a-e37b-44d4-92f7-67210b03aec3]
---*/
// Permanent requirement Case: the What through the public command only (REQ3). It stays when the architecture changes. Imports nothing outside node:*.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';

const cli = join(import.meta.dirname, '..', 'dist', 'skills', 'kaal-releases', 'scripts', 'kaal-releases.js');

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

test('TC7: a governed path fits only its own hop; the refused paths are listed', () => {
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

test('TC7: reserved steps are exclusive on both hops; an ungoverned path cannot use them', () => {
  const root = main({ [conf]: 'any -> wire/* -> main\n' });
  for (const [from, into] of [['kaal/x', 'wire/x'], ['wire/x', 'main']]) {
    const r = route(root, from, into, ['packages/p/file.ts']);
    assertOutcome(r, 'FAIL', 1);
    assert.match(JSON.stringify(r.result.detail), /packages\/p\/file\.ts/);
  }
  assertOutcome(route(root, 'kaal/x', 'main', ['packages/p/file.ts']), 'PASS', 0);
  assertOutcome(route(root, 'kaal/x', 'feature/y', ['packages/p/file.ts']), 'PASS', 0);
});

test('TC7: a reserved step of one route is refused to a path of another route', () => {
  const root = main({ [conf]: 'any -> wire/* -> main\n', 'docs/.kaal/config/release.conf': 'any -> docs/* -> main\n' });
  assertOutcome(route(root, 'docs/x', 'main', ['docs/a.md']), 'PASS', 0);
  assertOutcome(route(root, 'wire/x', 'main', ['docs/a.md']), 'FAIL', 1);
  assertOutcome(route(root, 'wire/x', 'main', ['.github/a.yml', 'docs/a.md']), 'FAIL', 1);
});

test('TC7: a nested config may tighten its ancestor but never weaken it', () => {
  const tight = main({ [conf]: 'any -> wire/* -> main\n', '.github/deep/.kaal/config/release.conf': 'any -> wire/* -> verify/* -> main\n' });
  assertOutcome(route(tight, 'wire/x', 'verify/y', ['.github/deep/f.yml']), 'PASS', 0);
  assertOutcome(route(tight, 'wire/x', 'main', ['.github/deep/f.yml']), 'FAIL', 1);
  assertOutcome(route(tight, 'wire/x', 'main', ['.github/f.yml']), 'PASS', 0);
  const weak = main({ [conf]: 'any -> wire/* -> main\n', '.github/deep/.kaal/config/release.conf': 'any -> main\n' });
  const r = route(weak, 'kaal/x', 'main', ['.github/deep/f.yml']);
  assertOutcome(r, 'UNKNOWN', 2);
  assert.match(JSON.stringify(r.result), /\.github\/deep/);
});

test('TC7: an unreadable config or no path is UNKNOWN, never a pass', () => {
  assertOutcome(route(main({ [conf]: 'any wire\n' }), 'wire/x', 'main', ['.github/a.yml']), 'UNKNOWN', 2);
  assertOutcome(route(main({}), 'wire/x', 'main', []), 'UNKNOWN', 2);
});

test('TC7: a config is never read through a symlink, so nothing outside the main checkout can declare a route (fail closed)', () => {
  const outside = main({ 'release.conf': 'any -> main\n', '.kaal/config/release.conf': 'any -> main\n' });
  const delivery = ['kaal/x', 'main', ['.github/a.yml']] as const;
  const fileLink = main({});
  mkdirSync(join(fileLink, '.github', '.kaal', 'config'), { recursive: true });
  symlinkSync(join(outside, 'release.conf'), join(fileLink, '.github', '.kaal', 'config', 'release.conf'));
  const viaFile = route(fileLink, ...delivery);
  assertOutcome(viaFile, 'UNKNOWN', 2);
  assert.match(JSON.stringify(viaFile.result), /\.github\/\.kaal\/config\/release\.conf/);
  const dirLink = main({});
  mkdirSync(join(dirLink, '.github'), { recursive: true });
  symlinkSync(join(outside, '.kaal'), join(dirLink, '.github', '.kaal'));
  assertOutcome(route(dirLink, ...delivery), 'UNKNOWN', 2);
  const configLink = main({});
  mkdirSync(join(configLink, '.github', '.kaal'), { recursive: true });
  symlinkSync(join(outside, '.kaal', 'config'), join(configLink, '.github', '.kaal', 'config'));
  assertOutcome(route(configLink, ...delivery), 'UNKNOWN', 2);
});

test('TC7: the package ships a Skill that tells how to split a mixed delivery with route', () => {
  const skill = readFileSync(join(import.meta.dirname, '..', '13-source', 'skills', 'kaal-releases', 'SKILL.md'), 'utf8');
  const fm = Object.fromEntries([...(/^---\r?\n([\s\S]*?)\r?\n---/.exec(skill)?.[1] ?? '').matchAll(/^([a-z-]+):\s*(.*)$/gm)].map((m) => [m[1], m[2].trim()]));
  assert.equal(fm.name, 'kaal-releases');
  assert.ok((fm.description ?? '').length > 0 && fm.description.length <= 1024);
  assert.match(skill, /kaal-releases route/);
  assert.match(skill, /mixed delivery/i);
  assert.match(skill, /split/i);
});

test('TC7: a config may hold a SYNC route beside its shipping route; --sync makes the source main and never falls back', () => {
  const root = main({ [conf]: 'any -> wire/* -> main\nmain -> kaal/**\n' });
  const governed = ['.github/workflows/a.yml'];
  assertOutcome(route(root, 'wire/x', 'main', governed), 'PASS', 0);
  assertOutcome(route(root, 'main', 'kaal/x', governed), 'PASS', 0);
  assertOutcome(route(root, 'feature/x', 'kaal/x', governed), 'FAIL', 1);
  assertOutcome(route(root, 'feature/x', 'kaal/x', ['packages/p/file.ts']), 'PASS', 0);
  const sync = (from: string, into: string) => {
    const r = spawnSync('node', [cli, 'route', '--root', root, '--from', from, '--into', into, '--sync', ...governed], { encoding: 'utf8' });
    return { status: r.status, result: JSON.parse(r.stdout) };
  };
  const ok = sync('claude/x-sync', 'kaal/x');
  assert.equal(ok.status, 0);
  assert.equal(ok.result.detail.sync, true);
  assert.equal(sync('wire/x', 'main').status, 1);
  assertOutcome(route(main({ [conf]: 'any -> kaal/** -> wire/*\n' }), 'any', 'kaal/x', governed), 'UNKNOWN', 2);
});

test('TC7: an explicit SYNC is judged against SYNC routes only, and a nested config may not add a more permissive route', () => {
  const root = main({ [conf]: 'any -> wire/* -> main\nmain -> kaal/**\n' });
  const governed = ['.github/workflows/a.yml'];
  assertOutcome(route(root, 'main', 'wire/x', governed), 'PASS', 0);
  const sync = spawnSync('node', [cli, 'route', '--root', root, '--from', 'claude/x-sync', '--into', 'wire/x', '--sync', ...governed], { encoding: 'utf8' });
  assert.equal(sync.status, 1);
  const nested = main({ [conf]: 'any -> wire/* -> main\n', '.github/workflows/.kaal/config/release.conf': 'any -> wire/* -> main\nany -> main\n' });
  assertOutcome(route(nested, 'wire/x', 'main', governed), 'UNKNOWN', 2);
});

// ---- discovery below a .kaal folder, and an explicit SYNC into a collector (CHG11) ----
const syncRoute = (root: string, into: string, paths: string[]) => {
  const r = spawnSync('node', [cli, 'route', '--root', root, '--from', 'x', '--into', into, '--sync', ...paths], { encoding: 'utf8' });
  return { status: r.status, result: r.stdout.trim() ? JSON.parse(r.stdout) : undefined };
};
const pkgRoutes = (cap: string) => `any -> kaal/${cap}/* -> main\nmain -> kaal/*/*\n`;

test('a config below a .kaal folder governs its folder; another capability stays ungoverned; a symlinked folder is never followed', () => {
  const files = { 'packages/kaal-a/.kaal/config/release.conf': pkgRoutes('a'), '.kaal/changes/a/.kaal/config/release.conf': pkgRoutes('a') };
  assert.equal(route(main(files), 'feature/x', 'kaal/a/x', ['packages/kaal-a/x.md', '.kaal/changes/a/26/12/12/01/act.md']).status, 0);
  assert.equal(route(main(files), 'feature/x', 'kaal/a/x', ['.kaal/changes/b/26/12/12/01/act.md']).status, 1);
  const root = main({ 'packages/kaal-a/.kaal/config/release.conf': pkgRoutes('a'), 'elsewhere/a/.kaal/config/release.conf': pkgRoutes('a') });
  mkdirSync(join(root, '.kaal'), { recursive: true });
  symlinkSync(join(root, 'elsewhere'), join(root, '.kaal', 'changes'));
  assert.equal(route(root, 'feature/x', 'kaal/a/x', ['.kaal/changes/a/26/act.md']).status, 1);
});

test('an explicit SYNC into a collector carries other packages\' paths; the same delivery without --sync, and a SYNC into main, are refused', () => {
  const files = { 'packages/kaal-a/.kaal/config/release.conf': pkgRoutes('a'), 'packages/kaal-b/.kaal/config/release.conf': pkgRoutes('b') };
  const paths = ['packages/kaal-a/x.md', 'packages/kaal-b/x.md'];
  assert.equal(syncRoute(main(files), 'kaal/a/x', paths).status, 0);
  assert.equal(route(main(files), 'main', 'kaal/a/x', paths).status, 1);
  assert.equal(syncRoute(main(files), 'main', paths).status, 1);
  assert.equal(syncRoute(main(files), 'kaal/a/x', []).status, 2, 'an empty path list stays UNKNOWN, also with --sync');
});

test('one delivery, one complete route: different routes cannot share a delivery even on a common hop; line order does not matter; a SYNC is outside', () => {
  const short = 'any -> wire/* -> main\n', long = 'any -> integrating/* -> wire/* -> main\n';
  const two = (x: string, y: string) => main({ 'a/.kaal/config/release.conf': x, 'b/.kaal/config/release.conf': y });
  assert.equal(route(two(short, long), 'wire/x', 'main', ['a/f.md', 'b/f.md']).status, 1);
  assert.equal(route(two(short, short), 'wire/x', 'main', ['a/f.md', 'b/f.md']).status, 0);
  assert.equal(route(two(short + 'main -> kaal/*\n', 'main -> kaal/*\n' + short), 'wire/x', 'main', ['a/f.md', 'b/f.md']).status, 0);
  assert.equal(route(two(short, short + short), 'wire/x', 'main', ['a/f.md', 'b/f.md']).status, 0, 'a repeated line is the same set');
  assert.equal(syncRoute(two(short + 'main -> kaal/*\n', long + 'main -> kaal/*\n'), 'kaal/x', ['a/f.md', 'b/f.md']).status, 0);
});

test('the first route config of a folder rides wire/* into main; an existing config, another file, a collector and an ancestor-governed folder do not', () => {
  const github = { '.github/.kaal/config/release.conf': 'any -> wire/* -> main\n' };
  const first = ['.agents/.kaal/config/release.conf', '.claude/.kaal/config/release.conf'];
  assert.equal(route(main(github), 'wire/x', 'main', first).status, 0);
  const existing = main({ ...github, '.agents/.kaal/config/release.conf': 'any -> wire/* -> main\n' });
  assert.equal(route(existing, 'engineering/x', 'main', ['.agents/.kaal/config/release.conf']).status, 1);
  assert.equal(route(main(github), 'wire/x', 'main', ['.agents/.kaal/config/release.conf', '.agents/a.md']).status, 1);
  assert.equal(route(main(github), 'wire/x', 'kaal/x', first).status, 1);
  const ancestor = main({ ...github, '.agents/.kaal/config/release.conf': 'any -> integrating/* -> main\n' });
  assert.equal(route(ancestor, 'wire/x', 'main', ['.agents/sub/.kaal/config/release.conf']).status, 1);
});

test('a result over 64 KiB read through a shell pipe arrives whole, with the verdict as exit status', () => {
  const root = main({ 'a/.kaal/config/release.conf': 'any -> wire/* -> main\n' });
  const paths = Array.from({ length: 700 }, (_, i) => `a/dir${i}/file-with-a-long-name-${i}.md`);
  const r = spawnSync('sh', ['-c', 'out=$(node "$@"); code=$?; printf %s "$out"; exit $code', 'sh', cli, 'route', '--root', root, '--from', 'wire/x', '--into', 'main', ...paths], { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 });
  assert.ok(Buffer.byteLength(r.stdout) > 65536);
  assert.equal(r.status, 0);
  const fail = spawnSync('sh', ['-c', 'out=$(node "$@"); code=$?; printf %s "$out"; exit $code', 'sh', cli, 'route', '--root', root, '--from', 'main', '--into', 'main', ...paths], { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 });
  assert.equal(fail.status, 1, 'a refused delivery keeps its FAIL status');
  assert.doesNotThrow(() => JSON.parse(fail.stdout));
});
