/*---
id: TC783
guid: 380055a5-add0-47ec-b2b7-93b690ff3bb0
verifies: [8043d5b4-89bd-42d9-a796-7be6ca639af4]
---*/
// Change Test Case of CHG77: it dies with the Change. It reads the source workflow.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const wf = readFileSync(new URL('../../../../13-source/github/workflows/kaal-publishing.yml', import.meta.url), 'utf8');
const job = (name: string) => {
  const a = wf.indexOf(`\n  ${name}:\n`); assert.ok(a >= 0, `job ${name}`);
  const rest = wf.slice(a + 1); const next = rest.slice(1).search(/\n {2}[a-z-]+:\n/);
  return next < 0 ? rest : rest.slice(0, next + 1);
};
const shipCall = () => { const l = wf.split('\n').find((x) => /packages-tool\.sh ship /.test(x)); assert.ok(l, 'the Ship call exists'); return l!; };

test('GAP1: the Ship call passes the repository, the repository of record and the observation', () => {
  const c = shipCall();
  assert.match(c, /--repository "\$PACKAGE"/, 'the package folder, a git work tree');
  assert.match(c, /--remote "\$record"/, 'the same record string the tag block passes');
  assert.match(c, /--tag-protection \S*tag-protection\.json/, 'the observation file');
});

test('GAP1: the stage job reads the full history and brings the observation, and the tag block names the record once', () => {
  const stage = job('stage-publishing');
  assert.match(stage.slice(stage.indexOf('actions/checkout'), stage.indexOf('actions/setup-node')), /fetch-depth: 0/, 'M must be an ancestor that can be read');
  assert.ok(stage.includes('kaal-publishing-handoff'), 'the observation comes with the handoff artifact');
  assert.equal((wf.match(/record="https:\/\/github\.com\//g) ?? []).length, 1, 'the record string is built once');
});
