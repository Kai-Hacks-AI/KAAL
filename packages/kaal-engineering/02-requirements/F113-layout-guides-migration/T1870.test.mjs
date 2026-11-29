// Case engineering/T1870 tests: engineering/F113
import assert from 'node:assert/strict';
import { reference, template, text } from './fixture.mjs';
export const id = 'engineering/T1870';
export const tests = ['engineering/F113'];
export const title = 'the reference carries the settled points as data: the children of 13-source, where each lands in dist, the root tooling files, the home of each unnamed folder, the new name of each old one';
export async function run() {
  const t = template();
  const source = t.folders.find((f) => f.name === '13-source');
  for (const c of ['skill', 'scripts', 'unit-tests', 'workflows', 'review-items', 'lib', 'bin', 'payload', 'templates', 'docs', 'build', 'kaal']) assert.ok(source.children.includes(c), `13-source does not have ${c}`);
  assert.equal(source.closed, true, '13-source is no longer closed');
  assert.deepEqual(t.distMap, { skill: 'skills/<name>', scripts: 'skills/<name>/scripts', lib: 'lib', bin: 'bin', payload: 'payload', templates: 'templates', docs: 'docs', kaal: 'kaal', 'AGENTS.md': 'AGENTS.md' });
  assert.ok(!('build' in t.distMap), 'the build is shipped');
  for (const n of ['tsconfig*.json', '.gitignore', '.gitattributes', '.npmignore']) assert.ok(t.rootTooling?.includes(n), `root tooling lacks ${n}`);
  const homes = { lib: '13-source/lib', src: '13-source/lib', bin: '13-source/bin', docs: '13-source/docs', payload: '13-source/payload', templates: '13-source/templates', scripts: '13-source/scripts', skills: '13-source/skill', test: '13-source/unit-tests', tests: '13-source/unit-tests' };
  for (const [from, to] of Object.entries(homes)) assert.equal(t.homes?.[from], to, `the home of ${from} is not ${to}`);
  assert.deepEqual(t.classify, ['capability', 'kaal'], 'capability and kaal are not left to be classified by purpose');
  for (const n of ['capability', 'kaal']) assert.equal(t.homes?.[n], undefined, `${n} is given a home without looking at what it holds`);
  assert.deepEqual(t.homes?.plan, ['10-intent', '11-requirements', '12-architecture'], 'plan is not left to the owner among the three concerns');
  assert.deepEqual(t.legacy, { '00-changes': '01-changes', '01-intent': '10-intent', '02-requirements': '11-requirements', '03-architecture': '12-architecture', '04-test': '13-source/unit-tests', '05-src': '13-source', '06-defects': '15-defects' });
  const md = text(reference);
  for (const old of Object.keys(t.legacy)) assert.ok(md.includes(old), `the reference text does not name the old ${old}`);
  for (const w of ['distMap', 'rootTooling', 'homes', 'legacy']) assert.ok(md.includes(w), `the reference text does not explain ${w}`);
}
