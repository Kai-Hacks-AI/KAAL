// Case review/T1970 tests: review/F39. The Approver declares exactly five abilities, the four of review/C8 and write-contents, and no other App may declare write-contents.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const id = 'review/T1970';
export const tests = ['review/F39'];
export const title = 'the declaration of the Approver holds exactly approve-pull-requests, read-checks, read-contents, read-pull-requests and write-contents, a declaration without write-contents or with any other ability is out with its own finding, and the Inspector that declares write-contents is out';
const root = fileURLToPath(new URL('../../', import.meta.url));
const FIVE = ['approve-pull-requests', 'read-checks', 'read-contents', 'read-pull-requests', 'write-contents'];

export async function run() {
  const approver = new URL('13-source/github-apps/approver.json', pathToFileURL(root));
  const inspector = new URL('13-source/github-apps/inspector.json', pathToFileURL(root));
  const apps = new URL('13-source/scripts/judge-app.mjs', pathToFileURL(root));
  assert.ok(existsSync(approver) && existsSync(apps), 'missing: the declaration of the Approver or the judgement of Apps');
  const { readDeclaration } = await import(apps.href);
  const text = readFileSync(approver, 'utf8');
  const read = readDeclaration(text, 'approver');
  assert.deepEqual(read.findings, [], `missing: the declaration of the Approver is read with findings (${read.findings.map((x) => `${x.kind}:${x.detail}`)})`);
  assert.deepEqual([...read.declaration.abilities].sort(), FIVE, 'missing: write-contents in the abilities of the Approver');

  const mutate = (f) => { const x = JSON.parse(text); f(x); return JSON.stringify(x); };
  const found = (t, app = 'approver') => readDeclaration(t, app).findings.map((x) => `${x.kind}`);
  assert.ok(found(mutate((x) => { x.abilities = x.abilities.filter((a) => a !== 'write-contents'); })).includes('ability-missing'), 'an Approver without write-contents is not refused');
  assert.ok(found(mutate((x) => { x.abilities.push('post-checks'); })).includes('ability-beyond-authority'), 'an Approver that signs checks is not refused');
  assert.ok(found(mutate((x) => { x.abilities.push('raise-pull-requests'); })).includes('ability-beyond-authority'), 'an Approver that raises is not refused');
  assert.ok(found(mutate((x) => { x.abilities.push('write-contents'); })).includes('ability-repeated'), 'a repeated write-contents is not refused');
  assert.ok(found(mutate((x) => { x.abilities = x.abilities.filter((a) => a !== 'read-contents'); })).includes('ability-missing'), 'read-contents stays listed: dropping it is not refused');

  const inspectorText = readFileSync(inspector, 'utf8');
  const withWrite = JSON.stringify({ ...JSON.parse(inspectorText), abilities: [...JSON.parse(inspectorText).abilities, 'write-contents'] });
  assert.ok(found(withWrite, 'inspector').includes('ability-beyond-authority'), 'an Inspector that declares write-contents is not refused');
  assert.deepEqual(readDeclaration(inspectorText).findings, [], 'the Inspector is read as before');
}
