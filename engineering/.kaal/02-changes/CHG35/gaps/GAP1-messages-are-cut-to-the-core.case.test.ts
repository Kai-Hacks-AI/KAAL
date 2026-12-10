/*---
id: TC612
guid: 3f0d0106-7602-46ea-8e68-6634a0d32766
verifies: [035e51a7-78cc-42cf-8ee2-6ca968b845d5]
---*/
// Change Case of CHG35: it dies with the Change. It judges sample messages by their shape; it tests the criterion, never the wording of the standard.
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';

const script = new URL('../../../wiring/workflows/message-shape.sh', import.meta.url).pathname;
const judge = (m: string) => spawnSync('bash', [script, m], { encoding: 'utf8' }).status;

test('GAP1: the script exists beside standard.md', () => assert.ok(existsSync(script)));

test('GAP1: one line, verdict first, reasons in brackets is accepted', () => {
  for (const m of ['Pick kaal-releases: needs-fix (README missing; skills/ not in files) → skill kaal-packages', 'verify tests standard: FAIL (decision jq never executed) → skill kaal-tests', 'prepare releases: PASS', 'Pick kaal-releases: ready-to-pack'])
    assert.equal(judge(m), 0, m);
});

test('GAP1: a failing verdict without its Skill, a long or a shapeless message is refused', () => {
  for (const m of ['Pick kaal-releases: needs-fix (README missing)', 'verify tests standard: FAIL', 'prepare releases: ERROR → skill', 'Error: Process completed with exit code 1', 'Pick failed\nsee the log above', 'Pick kaal-releases: needs-fix (a) (b) → skill kaal-packages', 'the artifact is made the way rc.0 is made, through the one place that reaches PACKAGES', ''])
    assert.equal(judge(m), 1, JSON.stringify(m));
});
