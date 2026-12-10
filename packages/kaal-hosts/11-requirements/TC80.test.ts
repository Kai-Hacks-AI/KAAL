/*---
id: TC80
guid: 6a1d3f52-9b47-4c0e-8d25-7e3b1f9a4c68
verifies: [c3c90247-1c63-4111-a374-cda0801d0caf]
hosts:
  abstraction: npmjs
target: [fake]
---*/
// REQ15, through the public library only: view, fetch with a rehash, offline pack and stage. The run chooses the registry (HOSTS_TARGET_NPMJS); the npm program is a fake that records what it was asked, except for pack, which runs the real npm offline.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import { HostsError, fetchTarball, npmPack, stagePublish, viewPackage } from '@kaihacksai/kaal-hosts';
import { registry, unknownBecause } from './fixtures-npmjs/target.ts';
import { sri } from './fixtures-npmjs/fake-registry.ts';
import { tarball } from './fixtures-archive/tar.ts';

const target = process.env.HOSTS_TARGET_NPMJS;
const skip = unknownBecause(['fake'], target);
const work = () => mkdtempSync(join(tmpdir(), 'hosts-npmjs-'));
const fakeNpm = fileURLToPath(new URL('./fixtures-npmjs/fake-npm.mjs', import.meta.url));
const bytes = Buffer.from('not really a tarball, but bytes the registry serves');
const codes = (r: { diagnostics: { code: string }[] }) => r.diagnostics.map((d) => d.code);
const pkg = (extra: Record<string, unknown> = {}) => ({ '@scope/pkg': { versions: { '1.0.0': { bytes }, '1.1.0-rc.0': { bytes: Buffer.from('rc') } }, distTags: { latest: '1.0.0', next: '1.1.0-rc.0' }, time: { '1.0.0': '2026-01-01T00:00:00.000Z', '1.1.0-rc.0': '2026-02-01T00:00:00.000Z' }, ...extra } });

test('TC80 verifies REQ15: view reports versions, integrity, dist-tags and times as the registry states them, for a scoped name', { skip }, async () => {
  const reg = await registry(target, { packages: pkg() });
  try {
    const r = await viewPackage({ name: '@scope/pkg', registry: reg.origin });
    assert.equal(r.outcome, 'PASS');
    const d = r.detail as any;
    assert.equal(d.exists, true);
    assert.deepEqual(d.distTags, { latest: '1.0.0', next: '1.1.0-rc.0' });
    const v = d.versions.find((x: any) => x.version === '1.0.0');
    assert.equal(v.integrity, sri(bytes));
    assert.equal(v.time, '2026-01-01T00:00:00.000Z');
    assert.equal(v.state, 'published');
    assert.equal(d.stagedVersions, null);
    assert.equal(reg.seen[0]!.path, '/@scope%2fpkg');
  } finally { await reg.close(); }
});

test('TC80 verifies REQ15: view reports a package absent only on 404, and anything it cannot classify as UNKNOWN', { skip }, async () => {
  const reg = await registry(target, { packages: pkg(), status: { '/boom': 500 }, raw: { '/page': '<html>not json</html>' } });
  try {
    const absent = await viewPackage({ name: 'nothing-here', registry: reg.origin });
    assert.equal(absent.outcome, 'PASS');
    assert.equal((absent.detail as any).exists, false);
    assert.ok(codes(absent).includes('package-absent'));
    for (const name of ['boom', 'page']) {
      const r = await viewPackage({ name, registry: reg.origin });
      assert.equal(r.outcome, 'UNKNOWN', name);
      assert.equal((r.detail as any)?.exists, undefined, `${name} is not reported absent`);
    }
  } finally { await reg.close(); }
  const closed = await new Promise<number>((ok) => { const s = createServer(); s.listen(0, '127.0.0.1', () => { const p = (s.address() as { port: number }).port; s.close(() => ok(p)); }); });
  const unreachable = await viewPackage({ name: 'pkg', registry: `http://127.0.0.1:${closed}` });
  assert.equal(unreachable.outcome, 'UNKNOWN');
  assert.ok(codes(unreachable).includes('registry-unreachable'));
});

test('TC80 verifies REQ15: fetch writes the file when the digest it computed agrees with the registry and with the caller', { skip }, async () => {
  const reg = await registry(target, { packages: pkg() });
  const dir = work();
  try {
    const file = join(dir, 'out.tgz');
    const r = await fetchTarball({ name: '@scope/pkg', version: '1.0.0', file, registry: reg.origin, expectedIntegrity: sri(bytes) });
    assert.equal(r.outcome, 'PASS');
    assert.deepEqual(readFileSync(file), bytes);
    const d = r.detail as any;
    assert.equal(d.integrity, `sha512-${createHash('sha512').update(bytes).digest('base64')}`);
    assert.equal(d.statedIntegrity, sri(bytes));
  } finally { rmSync(dir, { recursive: true, force: true }); await reg.close(); }
});

test('TC80 verifies REQ15: fetch reports an integrity mismatch as a fact and leaves no file, whoever disagrees', { skip }, async () => {
  const wrong = sri(Buffer.from('something else'));
  const reg = await registry(target, { packages: { '@scope/pkg': { versions: { '1.0.0': { bytes }, '2.0.0': { bytes, statedIntegrity: wrong } } } } });
  const dir = work();
  try {
    const registryLies = join(dir, 'a.tgz');
    const a = await fetchTarball({ name: '@scope/pkg', version: '2.0.0', file: registryLies, registry: reg.origin });
    assert.equal(a.outcome, 'FAIL');
    assert.ok(codes(a).includes('integrity-mismatch'));
    assert.equal((a.detail as any).integrity, sri(bytes), 'the computed digest is reported');
    assert.equal(existsSync(registryLies), false);
    const callerDisagrees = join(dir, 'b.tgz');
    const b = await fetchTarball({ name: '@scope/pkg', version: '1.0.0', file: callerDisagrees, registry: reg.origin, expectedIntegrity: wrong });
    assert.equal(b.outcome, 'FAIL');
    assert.ok(codes(b).includes('expected-integrity-mismatch'));
    assert.equal(existsSync(callerDisagrees), false);
    assert.deepEqual(readdirSync(dir), [], 'nothing, not even a partial file, is left');
  } finally { rmSync(dir, { recursive: true, force: true }); await reg.close(); }
});

test('TC80 verifies REQ15: fetch checks the sha1 shasum as well as the sha512 integrity, and a package the registry does not hold is a FAIL, not a crash', { skip }, async () => {
  const reg = await registry(target, { packages: { '@scope/pkg': { versions: { '1.0.0': { bytes, statedShasum: 'a'.repeat(40) }, '2.0.0': { bytes, statedIntegrity: null, statedShasum: null } } } } });
  const dir = work();
  try {
    const badShasum = await fetchTarball({ name: '@scope/pkg', version: '1.0.0', file: join(dir, 'a.tgz'), registry: reg.origin });
    assert.equal(badShasum.outcome, 'FAIL', 'the integrity agrees, the shasum does not');
    assert.ok(codes(badShasum).includes('shasum-mismatch'));
    assert.ok(!codes(badShasum).includes('integrity-mismatch'));
    const nothing = await fetchTarball({ name: '@scope/pkg', version: '2.0.0', file: join(dir, 'b.tgz'), registry: reg.origin });
    assert.equal(nothing.outcome, 'UNKNOWN');
    assert.ok(codes(nothing).includes('integrity-not-stated'));
    const noPackage = await fetchTarball({ name: 'nothing-here', version: '1.0.0', file: join(dir, 'c.tgz'), registry: reg.origin });
    assert.equal(noPackage.outcome, 'FAIL');
    assert.ok(codes(noPackage).includes('package-absent'));
    assert.deepEqual(readdirSync(dir), []);
  } finally { rmSync(dir, { recursive: true, force: true }); await reg.close(); }
});

test('TC80 verifies REQ15: fetch refuses a tarball address on another origin, and a version the registry does not hold', { skip }, async () => {
  const reg = await registry(target, { packages: { '@scope/pkg': { versions: { '1.0.0': { bytes, tarballOrigin: 'http://127.0.0.1:1' } } } } });
  const dir = work();
  try {
    const cross = await fetchTarball({ name: '@scope/pkg', version: '1.0.0', file: join(dir, 'c.tgz'), registry: reg.origin });
    assert.notEqual(cross.outcome, 'PASS');
    assert.ok(codes(cross).includes('tarball-other-origin'));
    const missing = await fetchTarball({ name: '@scope/pkg', version: '9.9.9', file: join(dir, 'd.tgz'), registry: reg.origin });
    assert.equal(missing.outcome, 'FAIL');
    assert.ok(codes(missing).includes('version-absent'));
    assert.deepEqual(readdirSync(dir), []);
  } finally { rmSync(dir, { recursive: true, force: true }); await reg.close(); }
});

test('TC80 verifies REQ15: pack runs offline, ignores lifecycle scripts, and returns the file name and the integrity of the file', { skip }, async (t) => {
  const dir = work();
  try {
    const folder = join(dir, 'p');
    const out = join(dir, 'out');
    mkdirSync(folder); mkdirSync(out);
    const marker = join(dir, 'script-ran.txt').replaceAll('\\', '/');
    const scripts = Object.fromEntries(['prepack', 'postpack', 'prepublishOnly'].map((s) => [s, `node -e "require('fs').writeFileSync('${marker}','ran')"`]));
    writeFileSync(join(folder, 'package.json'), JSON.stringify({ name: 'offline-pack', version: '1.2.3', scripts }));
    writeFileSync(join(folder, 'index.js'), 'module.exports = 1;\n');
    const r = await npmPack({ folder, destination: out, env: { npm_config_registry: 'http://127.0.0.1:1', npm_config_fetch_retries: '0' } });
    if (r.outcome === 'UNKNOWN' && codes(r).includes('npm-not-found')) return t.skip('UNKNOWN: npm cannot be located on this machine, so no pack was exercised'); // recorded as skipped, never as a pass
    assert.equal(r.outcome, 'PASS', JSON.stringify(r));
    const d = r.detail as { fileName: string; file: string; integrity: string };
    assert.equal(d.fileName, 'offline-pack-1.2.3.tgz');
    assert.equal(d.integrity, sri(readFileSync(join(out, d.fileName))));
    assert.equal(existsSync(marker), false, 'no lifecycle script ran');
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('TC80 verifies REQ15: pack refuses a folder with a prepare script, which some npm versions run even with scripts ignored, and packs nothing', { skip }, async () => {
  const dir = work();
  try {
    const folder = join(dir, 'p');
    const out = join(dir, 'out');
    mkdirSync(folder); mkdirSync(out);
    const marker = join(dir, 'script-ran.txt').replaceAll('\\', '/');
    writeFileSync(join(folder, 'package.json'), JSON.stringify({ name: 'with-prepare', version: '1.0.0', scripts: { prepare: `node -e "require('fs').writeFileSync('${marker}','ran')"` } }));
    const r = await npmPack({ folder, destination: out });
    assert.equal(r.outcome, 'FAIL');
    assert.ok(codes(r).includes('lifecycle-script-present'));
    assert.equal(existsSync(marker), false);
    assert.deepEqual(readdirSync(out), []);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('TC80 verifies REQ15: stage passes exactly the file and the explicit dist-tag to `npm stage publish`, and nothing else', { skip }, async () => {
  const dir = work();
  try {
    const file = join(dir, 'x-1.0.0.tgz');
    writeFileSync(file, tarball([{ path: 'package/package.json', data: '{"name":"x","version":"1.0.0"}' }]));
    const record = join(dir, 'record.jsonl');
    const npm = { program: process.execPath, args: [fakeNpm] };
    const env = { FAKE_NPM_RECORD: record };
    const ok = await stagePublish({ file, tag: 'next', registry: 'http://127.0.0.1:1', npm, env });
    assert.equal(ok.outcome, 'PASS', JSON.stringify(ok));
    const calls = readFileSync(record, 'utf8').trim().split('\n').map((l) => JSON.parse(l) as string[]);
    assert.deepEqual(calls, [['stage', 'publish', file, '--tag', 'next', '--registry', 'http://127.0.0.1:1']]);
    assert.ok(calls.every((c) => c[0] === 'stage'), 'no call is a direct publish');
    const refused = await stagePublish({ file, tag: 'next', npm, env: { ...env, FAKE_NPM_EXIT: '1' } });
    assert.equal(refused.outcome, 'FAIL');
    assert.ok(codes(refused).includes('npm-refused'));
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('TC80 verifies REQ15: stage refuses a call without a tag, and an npm too old to stage is UNKNOWN and runs nothing', { skip }, async () => {
  const dir = work();
  try {
    const file = join(dir, 'x-1.0.0.tgz');
    writeFileSync(file, tarball([{ path: 'package/package.json', data: '{"name":"x","version":"1.0.0"}' }]));
    const record = join(dir, 'record.jsonl');
    const npm = { program: process.execPath, args: [fakeNpm] };
    for (const tag of [undefined, '', '  ']) {
      await assert.rejects(() => stagePublish({ file, tag: tag as string, npm, env: { FAKE_NPM_RECORD: record } }), (e: unknown) => e instanceof HostsError && e.code === 'TAG_REQUIRED');
    }
    const old = await stagePublish({ file, tag: 'next', npm, env: { FAKE_NPM_RECORD: record, FAKE_NPM_VERSION: '10.9.9' } });
    assert.equal(old.outcome, 'UNKNOWN');
    assert.ok(codes(old).includes('npm-too-old'));
    assert.equal(existsSync(record), false, 'npm was asked nothing but its version');
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('TC80 verifies REQ15: the library has no direct publish: `publish` appears only after `stage`', () => {
  // The source in the repository, the compiled module in the installed package: the same two words either way.
  const here = new URL('../13-source/npmjs.ts', import.meta.url);
  const source = readFileSync(existsSync(here) ? here : new URL('../13-source/npmjs.js', import.meta.url), 'utf8');
  const uses = [...source.matchAll(/['"`]publish['"`]/g)];
  assert.ok(uses.length > 0);
  for (const m of uses) assert.match(source.slice(Math.max(0, m.index - 12), m.index), /'stage',\s*$/, 'every publish argument follows stage');
});
