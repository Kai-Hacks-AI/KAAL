/*---
id: TC642
guid: e6b181cc-c0ff-4519-ae59-63f5fbefdd09
verifies: [16884f27-e455-4c0a-8de9-aaad0f2acf83]
---*/
// Change Test Case of CHG51: it dies with the Change. The real tests-bin.sh runs in this repository and in temporary trees.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const repo = new URL('../../../../../', import.meta.url).pathname.replace(/\/$/, '');
const script = join(repo, 'engineering/13-source/github/scripts/tests-bin.sh');
const ask = (root: string) => { const r = spawnSync('bash', [script, root], { encoding: 'utf8' }); return { code: r.status, out: r.stdout.trim() }; };
const tree = (bin: string | null, files: string[]) => {
  const d = mkdtempSync(join(tmpdir(), 'chg51-')); const p = join(d, 'packages/kaal-tests'); mkdirSync(p, { recursive: true });
  writeFileSync(join(p, 'package.json'), JSON.stringify(bin === null ? { name: 'x' } : { name: 'x', bin: { 'kaal-tests': bin } }));
  for (const f of files) { mkdirSync(join(p, f, '..'), { recursive: true }); writeFileSync(join(p, f), '//'); }
  return d;
};

test('GAP1: with the current TESTS it prints the existing file its bin declares', () => {
  const r = ask(repo); const declared = JSON.parse(spawnSync('node', ['-p', 'JSON.stringify(require(process.argv[1]).bin["kaal-tests"])', join(repo, 'packages/kaal-tests/package.json')], { encoding: 'utf8' }).stdout);
  assert.equal(r.code, 0); assert.equal(r.out, join(repo, 'packages/kaal-tests', declared)); assert.ok(existsSync(r.out));
});

test('GAP1: a bin that points into a built dist is printed as declared', () => {
  const d = tree('dist/skills/kaal-tests/scripts/kaal-tests.mjs', ['dist/skills/kaal-tests/scripts/kaal-tests.mjs']);
  const r = ask(d); assert.equal(r.code, 0); assert.equal(r.out, join(d, 'packages/kaal-tests/dist/skills/kaal-tests/scripts/kaal-tests.mjs'));
});

test('GAP1: a declared file that does not exist is UNKNOWN, with no fallback to the old source path', () => {
  const d = tree('dist/skills/kaal-tests/scripts/kaal-tests.mjs', ['skills/kaal-tests/scripts/kaal-tests.mjs']);
  const r = ask(d); assert.equal(r.code, 2); assert.match(r.out, /^UNKNOWN \(/); assert.doesNotMatch(r.out, /skills\/kaal-tests\/scripts\/kaal-tests\.mjs$/);
});

test('GAP1: no bin and no package.json are UNKNOWN', () => {
  const none = ask(tree(null, [])); assert.equal(none.code, 2); assert.match(none.out, /^UNKNOWN \(/);
  const empty = mkdtempSync(join(tmpdir(), 'chg51-')); const r = ask(empty); assert.equal(r.code, 2); assert.match(r.out, /^UNKNOWN \(/);
});
