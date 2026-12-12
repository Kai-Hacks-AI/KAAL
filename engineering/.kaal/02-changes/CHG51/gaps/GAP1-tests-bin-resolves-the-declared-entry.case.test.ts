/*---
id: TC642
guid: e6b181cc-c0ff-4519-ae59-63f5fbefdd09
verifies: [16884f27-e455-4c0a-8de9-aaad0f2acf83]
---*/
// Change Test Case of CHG51: it dies with the Change. The real tests-bin.sh runs in this repository and in temporary trees.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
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

// Amendment 1 (CPO hold on the DO): a package that declares a build is built through PACKAGES Pick first, and its entry is read from the Pick output.
// The fixture is a package with a build and a stub PACKAGES tool in the layout packages-tool.sh already supports (Fake the environment, not the behaviour).
const built = (pickExit: number) => {
  const d = mkdtempSync(join(tmpdir(), 'chg51b-')); const p = join(d, 'packages/kaal-tests'); mkdirSync(p, { recursive: true });
  writeFileSync(join(p, 'package.json'), JSON.stringify({ name: 'x', scripts: { build: 'tsc' }, bin: { 'kaal-tests': 'skills/kaal-tests/scripts/kaal-tests.js' } }));
  const t = join(d, 'packages/kaal-packages/skills/kaal-packages/scripts'); mkdirSync(t, { recursive: true });
  const dist = join(d, 'picked/dist');
  writeFileSync(join(t, 'kaal-packages.mjs'), `import fs from 'node:fs';
fs.appendFileSync(${JSON.stringify(join(d, 'calls.log'))}, process.argv.slice(2).join(' ') + '\\n');
if (process.argv[2] === 'pick' && ${pickExit} === 0) { fs.mkdirSync(${JSON.stringify(join(dist, 'skills/kaal-tests/scripts'))}, { recursive: true }); fs.writeFileSync(${JSON.stringify(join(dist, 'skills/kaal-tests/scripts/kaal-tests.js'))}, '//'); console.log(JSON.stringify({ dist: ${JSON.stringify(dist)} })); }
process.exit(${pickExit});`);
  return { d, dist };
};
const calls = (d: string) => existsSync(join(d, 'calls.log')) ? readFileSync(join(d, 'calls.log'), 'utf8').trim().split('\n') : [];

test('GAP1: a package that declares a build is picked first and its entry is read from the Pick output', () => {
  const { d, dist } = built(0);
  const r = ask(d); assert.equal(r.code, 0); assert.equal(r.out, join(dist, 'skills/kaal-tests/scripts/kaal-tests.js'));
  assert.deepEqual(calls(d), ['pick ' + join(d, 'packages/kaal-tests')]);
});

test('GAP1: a failed Pick is UNKNOWN, and the source tree is not used instead', () => {
  const { d } = built(1);
  mkdirSync(join(d, 'packages/kaal-tests/skills/kaal-tests/scripts'), { recursive: true }); writeFileSync(join(d, 'packages/kaal-tests/skills/kaal-tests/scripts/kaal-tests.js'), '//');
  const r = ask(d); assert.equal(r.code, 2); assert.match(r.out, /^UNKNOWN \(/);
});

test('GAP1: a package that declares no build is not picked', () => {
  const d = tree('skills/kaal-tests/scripts/kaal-tests.mjs', ['skills/kaal-tests/scripts/kaal-tests.mjs']);
  assert.equal(ask(d).code, 0); assert.deepEqual(calls(d), []);
});
