/*---
id: TC57
guid: ed5d6bd2-943c-407f-b8cb-ac02dbdc461c
verifies: [d133a959-1603-4493-9ee5-d7aa57d0e95d]
---*/
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const root = new URL('../../../', import.meta.url);
const has = path => existsSync(new URL(path, root));
const manifest = JSON.parse(readFileSync(new URL('package.json', root), 'utf8'));

test('TC57 verifies CHG25/GAP1: the Skill is TypeScript under 13-source, with its SKILL.md and references', () => {
  const scripts = '13-source/skills/kaal-packages/scripts/';
  for (const name of ['kaal-packages', 'pack', 'ship', 'build', 'bind', 'content', 'publishing-config']) {
    assert.equal(has(`${scripts}${name}.ts`), true, `${scripts}${name}.ts exists`);
  }
  assert.equal(has('13-source/skills/kaal-packages/SKILL.md'), true);
  assert.equal(has('13-source/skills/kaal-packages/references/package-standard.md'), true);
  assert.equal(has('tsconfig.json'), true);
});

test('TC57 verifies CHG25/GAP1: no JavaScript source is left in the Skill folder of the repository', () => {
  const leftovers = has('skills') ? readdirSync(new URL('skills/', root), { recursive: true }).filter(name => /\.[cm]?js$/.test(name)) : [];
  assert.deepEqual(leftovers, [], 'the built JavaScript is not kept in the repository');
});

test('TC57 verifies CHG25/GAP1: the build is declared and bin and exports name the built files', () => {
  assert.equal(manifest.kaalBuild?.language, 'typescript');
  assert.equal(manifest.kaalBuild?.project, 'tsconfig.json');
  assert.deepEqual(manifest.kaalBuild?.skill, { name: 'kaal-packages', source: '13-source/skills/kaal-packages' });
  assert.match(manifest.bin['kaal-packages'], /^skills\/kaal-packages\/scripts\/kaal-packages\.js$/);
  assert.match(manifest.exports['./publishing-config'], /\/publishing-config\.js$/);
});
