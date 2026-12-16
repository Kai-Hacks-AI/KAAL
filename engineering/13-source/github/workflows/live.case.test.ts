/*---
id: TC725
guid: 89961fd3-b6ed-40c0-9c0f-44b403d92415
verifies: [5e0a19e5-6504-465a-8994-3b9291d03d45]
---*/
// Standing Test Case of the workflow standard (STD1), from engineering/CHG65, narrowed by engineering/CHG70. It runs the judge on the real repository root, on the live .github/workflows and .github/.kaal/config, and requires PASS for Engineering's own workflows (the scope `engineering` of judge-scope.ts). The workflows of the capabilities are the known defect D1: its own Case, in engineering/.kaal/15-defects, holds that part; together the two judge every finding of the judge once.
// It is RED while the live workflows have violations or are missing: that is declared debt, not an exemption. It is not wired, not required and gates nothing, it contains no tolerance list and no baseline, and it turns GREEN only when the remediations are done. UNKNOWN stays UNKNOWN and is not PASS.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { test } from 'node:test';
import { describe, verdictOf } from './judge-scope.ts';

const repo = new URL('../../../../', import.meta.url).pathname.replace(/\/$/, '');

test("Engineering's own workflows follow every item of the workflow standard", () => {
  const r = spawnSync('bash', [join(repo, 'engineering/13-source/github/scripts/judge-workflows.sh'), repo], { encoding: 'utf8' });
  let result: any = null; try { result = JSON.parse(r.stdout); } catch { /* no result */ }
  assert.ok(result, 'the judge printed a result');
  const open = describe('engineering', result.findings, result);
  assert.equal(verdictOf('engineering', result.findings, result), 'PASS', open.length + ' finding(s) of Engineering not PASS: ' + open.slice(0, 12).join('; '));
});
