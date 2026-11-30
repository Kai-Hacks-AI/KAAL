// Case review/T2015 tests: review/F42. The Publisher declares exactly read-contents and create-tags, as the App kaal-publisher owned by kaal-review.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const id = 'review/T2015';
export const tests = ['review/F42'];
export const title = 'the declaration of the Publisher holds exactly read-contents and create-tags, for the app publisher owned by kaal-review with a purpose; a missing, an extra or a repeated ability, another owner, another app and a bad appId are each out with their own finding';
const root = fileURLToPath(new URL('../../', import.meta.url));

export async function run() {
  const file = new URL('13-source/github-apps/publisher.json', pathToFileURL(root));
  const apps = new URL('13-source/scripts/judge-app.mjs', pathToFileURL(root));
  assert.ok(existsSync(file), 'missing: 13-source/github-apps/publisher.json');
  const { readDeclaration } = await import(apps.href);
  const text = readFileSync(file, 'utf8');
  const read = readDeclaration(text, 'publisher');
  assert.deepEqual(read.findings, [], `missing: the declaration of the Publisher is read with findings (${read.findings.map((x) => `${x.kind}:${x.detail}`)})`);
  assert.deepEqual([...read.declaration.abilities].sort(), ['create-tags', 'read-contents'], 'the Publisher holds exactly two abilities');

  const mutate = (f) => { const x = JSON.parse(text); f(x); return JSON.stringify(x); };
  const found = (t) => readDeclaration(t, 'publisher').findings.map((x) => x.kind);
  assert.ok(found(mutate((x) => { x.abilities = ['read-contents']; })).includes('ability-missing'), 'a Publisher without create-tags is not refused');
  assert.ok(found(mutate((x) => { x.abilities = ['create-tags']; })).includes('ability-missing'), 'a Publisher without read-contents is not refused');
  for (const extra of ['post-checks', 'approve-pull-requests', 'raise-pull-requests', 'write-contents'])
    assert.ok(found(mutate((x) => { x.abilities.push(extra); })).includes('ability-beyond-authority'), `a Publisher that also holds ${extra} is not refused`);
  assert.ok(found(mutate((x) => { x.abilities.push('create-tags'); })).includes('ability-repeated'), 'a repeated create-tags is not refused');
  assert.ok(found(mutate((x) => { x.owner = 'release'; })).includes('wrong-owner'), 'another owner is not refused');
  assert.ok(found(mutate((x) => { x.app = 'approver'; })).includes('wrong-app'), 'another app is not refused');
  assert.ok(found(mutate((x) => { x.appId = 'abc'; })).includes('bad-app-id'), 'a bad appId is not refused');
}
