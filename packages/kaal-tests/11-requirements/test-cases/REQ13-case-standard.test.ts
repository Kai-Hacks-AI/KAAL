/*---
id: TC47
guid: f17b2300-d84b-4e31-8571-d8d4a66bf356
verifies: [91258809-8894-4109-98de-364bc589746b]
---*/
// Pass criterion: good Cases are not flagged (a declared block exception that finds the supplier Case by guid included); each bad Case is flagged with its rule and nothing else is.
// Target Case: it lives in the enduring solution, verifies targets only and outlives the Change. Written first and RED: no scan exists yet.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const pkg = join(import.meta.dirname, '..', '..');
const bin = () => join(pkg, Object.values(JSON.parse(readFileSync(join(pkg, 'package.json'), 'utf8')).bin as Record<string, string>)[0]);

const REQ = 'aaaaaaaa-0000-4000-8000-000000000001';
const GAP = 'bbbbbbbb-0000-4000-8000-000000000001';
const front = (id: string, guid: string, verifies: string, extra = '') => `/*---\nid: ${id}\nguid: ${guid}\nverifies: [${verifies}]\n${extra}---*/\n`;
const runs = "import {spawnSync} from 'node:child_process';spawnSync(process.execPath,['--test','good-target.test.mjs']);\n";
// A supplier Case found by its guid: the path is the result of a lookup, never a filename written into the Case.
const byGuid = "import {readdirSync,readFileSync} from 'node:fs';import {spawnSync} from 'node:child_process';"
  + "const file=readdirSync('.',{recursive:true}).find((f)=>String(f).endsWith('.mjs')&&readFileSync(f,'utf8').includes('guid: cccccccc-0000-4000-8000-000000000001'));"
  + "spawnSync(process.execPath,['--test',file]);\n";
const exception = 'exception: supplier-case-by-guid\n';
const body = "import {test} from 'node:test';test('x',()=>{});\n";

function fixture(): string {
  const root = mkdtempSync(join(tmpdir(), 'kaal-tests-std-'));
  const put = (path: string, text: string) => { mkdirSync(join(root, path, '..'), { recursive: true }); writeFileSync(join(root, path), text); };
  put('11-requirements/REQ1.md', `---\nid: REQ1\nguid: ${REQ}\n---\n`);
  put('02-changes/C1/gaps/G1.md', `---\nid: G1\nguid: ${GAP}\ntargets: [${REQ}]\n---\n`);
  put('11-requirements/test-cases/good-target.test.mjs', front('TC1', 'cccccccc-0000-4000-8000-000000000001', REQ) + body);
  put('02-changes/C1/gaps/good-change.test.mjs', front('TC2', 'cccccccc-0000-4000-8000-000000000002', GAP) + body);
  put('11-requirements/test-cases/bad-target-gap.test.mjs', front('TC3', 'cccccccc-0000-4000-8000-000000000003', GAP) + body);
  put('02-changes/C1/gaps/bad-change-req.test.mjs', front('TC4', 'cccccccc-0000-4000-8000-000000000004', REQ) + body);
  put('11-requirements/test-cases/bad-runs.test.mjs', front('TC5', 'cccccccc-0000-4000-8000-000000000005', REQ)
    + runs);
  put('02-changes/C1/blocks/good-block-exception.test.mjs', front('TC7', 'cccccccc-0000-4000-8000-000000000007', GAP, exception) + byGuid);
  put('02-changes/C1/blocks/bad-block-exception-by-filename.test.mjs', front('TC9', 'cccccccc-0000-4000-8000-000000000009', GAP, exception) + runs);
  put('11-requirements/test-cases/bad-exception-on-target.test.mjs', front('TC8', 'cccccccc-0000-4000-8000-000000000008', REQ, exception) + runs);
  put('11-requirements/test-cases/bad-reads.test.mjs', front('TC6', 'cccccccc-0000-4000-8000-000000000006', REQ)
    + "import {readFileSync} from 'node:fs';const t=readFileSync('report.tap','utf8');if(/# pass/.test(t)){}\n");
  return root;
}

test('good Cases are not flagged, each bad Case is flagged with its rule', () => {
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  const r = spawnSync(process.execPath, [bin(), 'check-cases', fixture()], { encoding: 'utf8', env });
  let out: any;
  try { out = JSON.parse(r.stdout); } catch { out = undefined; }
  assert.ok(out, 'a scan is printed');
  const flagged = Object.fromEntries(out.violations.map((v: any) => [v.file.split(/[\\/]/).pop(), v.rule]));
  assert.deepEqual(flagged, {
    'bad-target-gap.test.mjs': 'wrong-kind-target',
    'bad-change-req.test.mjs': 'wrong-kind-target',
    'bad-runs.test.mjs': 'runs-another-case',
    'bad-exception-on-target.test.mjs': 'runs-another-case',
    'bad-block-exception-by-filename.test.mjs': 'runs-another-case',
    'bad-reads.test.mjs': 'reads-case-output',
  });
  assert.equal('met' in out || 'verdict' in out, false, 'the scan gives facts and no verdict');
});
