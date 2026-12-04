/*---
id: TC47
guid: f17b2300-d84b-4e31-8571-d8d4a66bf356
verifies: [91258809-8894-4109-98de-364bc589746b]
---*/
// Pass criterion: good Cases (a Case verifying a requirement and a block together, a block that names no Cases) are not flagged; each bad one is flagged with its rule and nothing else is.
// Target Case: it lives in the enduring solution, outlives the Change. Written first and RED: no scan exists yet.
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
const front = (id: string, guid: string, verifies: string) => `/*---\nid: ${id}\nguid: ${guid}\nverifies: [${verifies}]\n---*/\n`;
const body = "import {test} from 'node:test';test('x',()=>{});\n";
const runs = "import {spawnSync} from 'node:child_process';spawnSync(process.execPath,['--test','good-target.test.mjs']);\n";

function fixture(): string {
  const root = mkdtempSync(join(tmpdir(), 'kaal-tests-std-'));
  const put = (path: string, text: string) => { mkdirSync(join(root, path, '..'), { recursive: true }); writeFileSync(join(root, path), text); };
  put('11-requirements/REQ1.md', `---\nid: REQ1\nguid: ${REQ}\n---\n`);
  put('02-changes/C1/gaps/G1.md', `---\nid: G1\nguid: ${GAP}\ntargets: [${REQ}]\n---\n`);
  const good1 = 'cccccccc-0000-4000-8000-000000000001';
  put('11-requirements/test-cases/good-target.test.mjs', front('TC1', good1, REQ) + body);
  // A Case may verify several kinds of target at once.
  put('11-requirements/test-cases/good-mixed.test.mjs', front('TC2', 'cccccccc-0000-4000-8000-000000000002', `${REQ}, ${GAP}`) + body);
  // A block is a target and names no Cases. A Case may verify a requirement and a block together.
  const BLOCK = 'eeeeeeee-0000-4000-8000-000000000001';
  put('02-changes/C1/blocks/B1.md', `---\nid: B1\nguid: ${BLOCK}\n---\n`);
  put('11-requirements/test-cases/good-shared.test.mjs', front('TC3', 'cccccccc-0000-4000-8000-000000000003', `${REQ}, ${BLOCK}`) + body);
  put('11-requirements/test-cases/bad-runs.test.mjs', front('TC5', 'cccccccc-0000-4000-8000-000000000005', REQ) + runs);
  put('11-requirements/test-cases/bad-reads.test.mjs', front('TC6', 'cccccccc-0000-4000-8000-000000000006', REQ)
    + "import {readFileSync} from 'node:fs';const t=readFileSync('report.tap','utf8');if(/# pass/.test(t)){}\n");
  // A target that stores a link back to its Case is the prohibited reverse relationship.
  put('11-requirements/bad-link.md', `---\nid: REQ9\nguid: aaaaaaaa-0000-4000-8000-000000000009\n---\n\n**Verified by:** TC1\n`);
  return root;
}

test('good Cases are not flagged, each bad Case is flagged with its rule', () => {
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  const r = spawnSync(process.execPath, [bin(), 'check-test-cases', fixture()], { encoding: 'utf8', env });
  let out: any;
  try { out = JSON.parse(r.stdout); } catch { out = undefined; }
  assert.ok(out, 'a scan is printed');
  const flagged = Object.fromEntries(out.violations.map((v: any) => [v.file.split(/[\\/]/).pop(), v.rule]));
  assert.deepEqual(flagged, {
    'bad-runs.test.mjs': 'runs-another-case',
    'bad-reads.test.mjs': 'reads-case-output',
    'bad-link.md': 'stored-reverse-link',
  });
  assert.equal('met' in out || 'verdict' in out, false, 'the scan gives facts and no verdict');
});
