// Case engineering/T1872 tests: engineering/F113
import assert from 'node:assert/strict';
import { GOOD, findings, judge, withManifest } from './fixture.mjs';
export const id = 'engineering/T1872';
export const tests = ['engineering/F113'];
export const title = 'the check reads the manifest: a package that ships from anywhere but dist is a finding, a built one is not, a manifest that does not parse is UNKNOWN, never clean';
export async function run() {
  for (const m of [{ bin: { x: 'bin/x.mjs' } }, { main: 'lib/index.mjs' }, { exports: { '.': './lib/index.mjs' } }, { exports: { '.': { import: './dist/i.mjs', default: './lib/i.mjs' } } }, { files: ['dist', 'skills'] }, { files: ['lib'] }]) {
    const r = judge(withManifest(GOOD, m));
    assert.equal(r.code, 1, `${JSON.stringify(m)} ships from the root and is not FAIL: ${r.out}`);
    assert.ok(findings(r.out).some((f) => f.startsWith('package.json') && f.includes('ships from the root')), `the finding does not say so: ${r.out}`);
  }
  for (const m of [{}, { name: 'kaal-x', version: '1.0.0' }, { main: 'dist/i.mjs', bin: { x: 'dist/bin/x.mjs' }, exports: { '.': { import: './dist/i.mjs' }, './package.json': './package.json' }, files: ['dist'] }]) {
    const r = judge(withManifest(GOOD, m));
    assert.equal(r.code, 0, `${JSON.stringify(m)} is faulted: ${r.out}`);
  }
  const bad = judge(withManifest(GOOD, 'not json'));
  assert.equal(bad.code, 2, `a manifest that does not parse is not UNKNOWN: ${bad.out}`);
  assert.ok(bad.out.startsWith('UNKNOWN') && bad.out.includes('package.json'), `the verdict does not name the manifest: ${bad.out}`);
  assert.equal(judge(withManifest([...GOOD, 'lib/x.mjs'], 'not json')).code, 1, 'a finding from the files is hidden by an unreadable manifest');
}
