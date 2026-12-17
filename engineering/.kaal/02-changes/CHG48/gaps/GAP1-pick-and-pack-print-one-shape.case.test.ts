/*---
id: TC637
guid: cf7ce190-70e2-4999-b627-a6cdb20cd92c
verifies: [8524fcf3-31eb-48af-9ab0-9d6e601b5f94]
---*/
// Change Test Case of CHG48: it dies with the Change. The real script runs against a stub PACKAGES tool that emits the old or the new shape.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const repo = new URL('../../../../../', import.meta.url).pathname;
// engineering/CHG74 (amendment 1): the same bytes at their one home since CHG46; the copy at the old path is removed.
const script = join(repo, 'engineering/13-source/github/scripts/packages-tool.sh');

const report = { verdict: 'PASS', findings: [], handoff: '/tmp/handoff-x', dist: '' };
const wrap = (r: object, outcome: string) => ({ schema: 'kaal-shares/result@1', tool: 'kaal-packages', kind: 'deterministic', execution: 'COMPLETED', diagnostics: [], outcome, detail: { report: r } });

// A checkout whose PACKAGES tool is a stub: every verb answers PK_OUT and exits PK_EXIT.
const checkout = (layout: 'mjs' | 'ts') => {
  const root = mkdtempSync(join(tmpdir(), 'chg48-'));
  const pkg = join(root, 'packages/kaal-packages');
  const tool = layout === 'ts' ? join(pkg, '13-source/skills/kaal-packages/scripts/kaal-packages.ts') : join(pkg, 'skills/kaal-packages/scripts/kaal-packages.mjs');
  mkdirSync(join(tool, '..'), { recursive: true });
  writeFileSync(join(pkg, 'package.json'), '{"name":"stub-packages","version":"0.0.0"}');
  writeFileSync(tool, "process.stdout.write(process.env.PK_OUT ?? ''); process.exit(Number(process.env.PK_EXIT ?? 0));\n");
  return { root, pkg };
};
const run = (c: { root: string; pkg: string }, out: string, exit: number, ...args: string[]) => {
  const r = spawnSync('bash', [script, ...args], { encoding: 'utf8', env: { ...process.env, KAAL_REPO_ROOT: c.root, RUNNER_TEMP: join(c.root, 'tmp'), PK_OUT: out, PK_EXIT: String(exit) } });
  return { code: r.status, out: r.stdout, err: r.stderr };
};

test("GAP1: the bare report of today is printed byte for byte, with PACKAGES' own exit status", () => {
  const c = checkout('mjs'); const bare = JSON.stringify(report);
  const a = run(c, bare, 0, 'pick', c.pkg);
  assert.equal(a.out, bare); assert.equal(a.code, 0);
  const b = run(c, JSON.stringify({ ...report, verdict: 'FAIL' }), 1, 'pick', c.pkg);
  assert.equal(b.code, 1, 'a FAIL stays a FAIL');
});

test('GAP1: a conforming result prints the bare report from detail.report, PASS and FAIL alike, exit status unchanged', () => {
  const c = checkout('mjs');
  const a = run(c, JSON.stringify(wrap(report, 'PASS')), 0, 'pick', c.pkg);
  assert.deepEqual(JSON.parse(a.out || 'null'), report, 'the report is printed, not the result: ' + a.out + a.err); assert.equal(a.code, 0);
  assert.equal(spawnSync(process.execPath, ['-p', 'JSON.parse(require("fs").readFileSync(0,"utf8")).handoff'], { input: a.out, encoding: 'utf8' }).stdout.trim(), '/tmp/handoff-x', 'the workflows read .handoff from it');
  const failing = { ...report, verdict: 'FAIL', findings: [{ code: 'X' }] };
  const b = run(c, JSON.stringify(wrap(failing, 'FAIL')), 1, 'pick', c.pkg);
  assert.deepEqual(JSON.parse(b.out || 'null'), failing); assert.equal(b.code, 1, 'a FAIL stays a FAIL');
});

test('GAP1: anything unconforming is printed as it is: text, a result without a report, an array', () => {
  const c = checkout('mjs');
  for (const raw of ['npm notice something\n', JSON.stringify({ schema: 'kaal-shares/result@1', outcome: 'ERROR', detail: {} }), '[1,2]', '']) {
    const r = run(c, raw, 3, 'pick', c.pkg);
    assert.equal(r.out, raw, 'printed as it is'); assert.equal(r.code, 3, 'exit status unchanged');
  }
});

test('GAP1: pack prints the bare report from a conforming result too', () => {
  const c = checkout('mjs');
  const r = run(c, JSON.stringify(wrap({ verdict: 'PASS', receipt: 'r', tarball: 't' }, 'PASS')), 0, 'pack', '/tmp/handoff-x');
  assert.deepEqual(JSON.parse(r.out || 'null'), { verdict: 'PASS', receipt: 'r', tarball: 't' }, r.out + r.err); assert.equal(r.code, 0);
});

test('GAP1: the tool tarball step finds .dist in either shape (TypeScript layout)', () => {
  for (const shaped of [false, true]) {
    const c = checkout('ts'); const dist = join(c.root, 'dist-out'); mkdirSync(dist, { recursive: true });
    writeFileSync(join(dist, 'package.json'), '{"name":"stub-dist","version":"0.0.0"}');
    const rep = { ...report, dist };
    const r = run(c, JSON.stringify(shaped ? wrap(rep, 'PASS') : rep), 0, 'tool-tarball');
    assert.equal(r.code, 0, (shaped ? 'conforming' : 'bare') + ': ' + r.err);
    assert.match(r.out, /stub-dist-0\.0\.0\.tgz sha512-/, 'a tarball of the dist was made');
  }
});
