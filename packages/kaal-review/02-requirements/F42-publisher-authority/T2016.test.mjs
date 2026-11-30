// Case review/T2016 tests: review/F42. The three declarations are together in under review/F33, and the purpose of the Publisher says it never updates or deletes a tag.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const id = 'review/T2016';
export const tests = ['review/F42'];
export const title = 'the Inspector, the Approver and the Publisher together are in under the separation of Apps, a Publisher that approves, signs checks or raises is out, another App that approves is out, a shared appId is out, and the purpose of the Publisher says it never updates or deletes a tag';
const root = fileURLToPath(new URL('../../', import.meta.url));
const at = (p) => new URL(`13-source/github-apps/${p}`, pathToFileURL(root));

export async function run() {
  assert.ok(existsSync(at('publisher.json')), 'missing: 13-source/github-apps/publisher.json');
  const { readDeclaration, judgeApps } = await import(new URL('13-source/scripts/judge-app.mjs', pathToFileURL(root)).href);
  const r = (file, app) => readDeclaration(readFileSync(at(file), 'utf8'), app);
  const [i, a, p] = [r('inspector.json', 'inspector'), r('approver.json', 'approver'), r('publisher.json', 'publisher')];
  for (const x of [i, a, p]) assert.deepEqual(x.findings, [], 'a declaration is read with findings');
  assert.deepEqual(judgeApps([i.declaration, a.declaration, p.declaration]), { verdict: 'in', findings: [] }, 'the three declarations together are in');

  const kinds = (set) => judgeApps(set).findings.map((x) => x.kind);
  const P = p.declaration;
  assert.ok(kinds([i.declaration, a.declaration, { ...P, abilities: [...P.abilities, 'approve-pull-requests'] }]).includes('approves-beyond-approver'), 'a Publisher that approves is not out');
  assert.ok(kinds([i.declaration, a.declaration, { ...P, abilities: [...P.abilities, 'approve-pull-requests', 'raise-pull-requests'] }]).includes('raises-and-approves'), 'a Publisher that raises and approves is not out');
  assert.ok(kinds([i.declaration, a.declaration, { ...P, appId: a.declaration.appId ?? '1' }, { ...a.declaration, appId: a.declaration.appId ?? '1' }]).includes('shared-app-id'), 'a shared appId is not out');
  assert.match(P.purpose, /never updates or deletes a tag/, 'the purpose of the Publisher does not say it never updates or deletes a tag');
}
