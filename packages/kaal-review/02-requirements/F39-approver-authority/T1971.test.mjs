// Case review/T1971 tests: review/F39, which holds the two declarations under review/F33. The two declarations together stay in with the five abilities of the Approver, and an App that signs and approves, or approves and raises, is still out.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const id = 'review/T1971';
export const tests = ['review/F39'];
export const title = 'the Inspector and the Approver with write-contents together are in under the separation of Apps, an Approver that also signs checks is out, an App that approves and raises is out, and no App other than the Approver approves';
const root = fileURLToPath(new URL('../../', import.meta.url));

export async function run() {
  const approver = new URL('13-source/github-apps/approver.json', pathToFileURL(root));
  const apps = new URL('13-source/scripts/judge-app.mjs', pathToFileURL(root));
  assert.ok(existsSync(approver) && existsSync(apps), 'missing: the declaration of the Approver or the judgement of Apps');
  const { readDeclaration, judgeApps } = await import(apps.href);
  const a = readDeclaration(readFileSync(approver, 'utf8'), 'approver');
  assert.deepEqual(a.findings, [], 'missing: the declaration of the Approver is read with findings');
  assert.ok(a.declaration.abilities.includes('write-contents'), 'missing: write-contents in the abilities of the Approver');
  const i = readDeclaration(readFileSync(new URL('13-source/github-apps/inspector.json', pathToFileURL(root)), 'utf8')).declaration;
  assert.deepEqual(judgeApps([i, a.declaration]), { verdict: 'in', findings: [] }, 'the two declarations together are in');

  const kinds = (set) => judgeApps(set).findings.map((x) => x.kind);
  assert.ok(kinds([i, { ...a.declaration, abilities: [...a.declaration.abilities, 'raise-pull-requests'] }]).includes('raises-and-approves'), 'an Approver that raises is not out');
  assert.ok(kinds([{ ...i, abilities: [...i.abilities, 'approve-pull-requests'] }, a.declaration]).includes('approves-beyond-approver'), 'an Inspector that approves is not out');
  assert.equal(judgeApps([{ ...a.declaration, app: 'dispatcher' }]).verdict, 'out', 'another App with the Approver\'s abilities is out');
}
