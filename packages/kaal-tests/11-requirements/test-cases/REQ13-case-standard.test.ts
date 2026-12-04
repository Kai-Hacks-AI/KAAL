/*---
id: TC47
guid: f17b2300-d84b-4e31-8571-d8d4a66bf356
verifies: [91258809-8894-4109-98de-364bc589746b]
---*/
// Pass criterion: good Cases (beside their target; a Case verifying two requirements, a block that names no Cases) are not flagged; each bad one (including a Case not beside its target, one that spans contexts and a requirement Case that imports the package's source) is flagged with its rule and nothing else is.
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
  put('11-requirements/good-target.test.mjs', front('TC1', good1, REQ) + body);
  // A Case may verify several targets, but they stay in one context (why = intent, what = requirements, where = architecture, change = gaps and blocks).
  const REQ2 = 'aaaaaaaa-0000-4000-8000-000000000002';
  put('11-requirements/REQ2.md', `---\nid: REQ2\nguid: ${REQ2}\n---\n`);
  put('11-requirements/good-multi.test.mjs', front('TC2', 'cccccccc-0000-4000-8000-000000000002', `${REQ}, ${REQ2}`) + body);
  // A block is a target in the change context and names no Cases.
  const BLOCK = 'eeeeeeee-0000-4000-8000-000000000001';
  put('02-changes/C1/blocks/B1.md', `---\nid: B1\nguid: ${BLOCK}\n---\n`);
  put('02-changes/C1/blocks/good-block.test.mjs', front('TC3', 'cccccccc-0000-4000-8000-000000000003', BLOCK) + body);
  // Mixing contexts is flagged: a requirement with a gap, a requirement with an intent.
  const INT = 'ffffffff-0000-4000-8000-000000000001';
  put('10-intent/INT1.md', `---\nid: INT1\nguid: ${INT}\n---\n`);
  put('11-requirements/bad-spans-gap.test.mjs', front('TC8', 'cccccccc-0000-4000-8000-000000000008', `${REQ}, ${GAP}`) + body);
  put('11-requirements/bad-spans-intent.test.mjs', front('TC10', 'cccccccc-0000-4000-8000-000000000010', `${REQ}, ${INT}`) + body);
  put('11-requirements/bad-source.test.mjs', front('TC11', 'cccccccc-0000-4000-8000-000000000011', REQ) + "import {x} from '../13-source/internal.js';\n" + body);
  put('11-requirements/bad-runs.test.mjs', front('TC5', 'cccccccc-0000-4000-8000-000000000005', REQ) + runs);
  put('11-requirements/bad-reads.test.mjs', front('TC6', 'cccccccc-0000-4000-8000-000000000006', REQ)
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
  const STANDARD = ['runs-another-case', 'reads-case-output', 'stored-reverse-link', 'case-not-beside-target', 'case-spans-contexts', 'requirement-case-reaches-source'];
  const flagged = Object.fromEntries(out.violations.filter((v: any) => STANDARD.includes(v.rule)).map((v: any) => [v.file.split(/[\\/]/).pop(), v.rule]));
  assert.deepEqual(flagged, {
    'bad-runs.test.mjs': 'runs-another-case',
    'bad-reads.test.mjs': 'reads-case-output',
    'bad-link.md': 'stored-reverse-link',
    'bad-placed.test.mjs': 'case-not-beside-target',
    'bad-spans-gap.test.mjs': 'case-spans-contexts',
    'bad-source.test.mjs': 'requirement-case-reaches-source',
    'bad-spans-intent.test.mjs': 'case-spans-contexts',
  });
  assert.equal('met' in out || 'verdict' in out, false, 'the scan gives facts and no verdict');
});

// PACKAGES block C4-B1: the scan also reports the structure of a package tree, as facts.
test('the scan reports Cases without verifies, unresolved guids, targets without id or guid, and unverified targets, resolving guids only within the package', () => {
  const root = mkdtempSync(join(tmpdir(), 'kaal-tests-conf-'));
  const put = (path: string, text: string) => { mkdirSync(join(root, path, '..'), { recursive: true }); writeFileSync(join(root, path), text); };
  const REQ1 = 'aaaaaaaa-0000-4000-8000-0000000000a1';
  put('packages/pkg/11-requirements/REQ1.md', `---\nid: REQ1\nguid: ${REQ1}\n---\n`);
  put('packages/pkg/11-requirements/REQ2.md', `---\nid: REQ2\nguid: aaaaaaaa-0000-4000-8000-0000000000a2\n---\n`);
  put('packages/pkg/11-requirements/REQ3.md', `---\nid: REQ3\n---\n`);
  put('packages/pkg/11-requirements/ok.test.mjs', front('TC1', 'cccccccc-0000-4000-8000-0000000000a1', REQ1) + body);
  put('packages/pkg/11-requirements/no-verifies.test.mjs', `/*---\nid: TC2\nguid: cccccccc-0000-4000-8000-0000000000a2\n---*/\n` + body);
  put('packages/pkg/11-requirements/dangling.test.mjs', front('TC3', 'cccccccc-0000-4000-8000-0000000000a3', 'ffffffff-0000-4000-8000-0000000000ff') + body);
  // A Case reaches only into its own package: a guid of another package is not resolved here.
  const EXT = 'eeeeeeee-0000-4000-8000-0000000000e1';
  const MINE = 'eeeeeeee-0000-4000-8000-0000000000e2';
  put('packages/other/02-changes/C1/blocks/B1.md', `---\nid: B1\nguid: ${EXT}\n---\n`);
  put('packages/pkg/02-changes/C1/blocks/B9.md', `---\nid: B9\nguid: ${MINE}\n---\n`);
  put('packages/pkg/11-requirements/external.test.mjs', front('TC4', 'cccccccc-0000-4000-8000-0000000000a4', EXT) + body);
  put('packages/other/11-requirements/supplier.test.mjs', front('TC9', 'cccccccc-0000-4000-8000-0000000000a9', MINE) + body);
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  const r = spawnSync(process.execPath, [bin(), 'check-test-cases', join(root, 'packages', 'pkg')], { encoding: 'utf8', env });
  let out: any;
  try { out = JSON.parse(r.stdout); } catch { out = undefined; }
  assert.ok(out, 'a scan is printed');
  assert.equal(out.schema, 'kaal-tests/check-test-cases@1');
  const found = out.violations.map((v: any) => `${v.file.split(/[\\/]/).pop()}:${v.rule}`).sort();
  assert.deepEqual(found, [
    'B9.md:unverified-target',
    'REQ2.md:unverified-target',
    'REQ3.md:target-without-id-or-guid',
    'dangling.test.mjs:unresolved-verifies',
    'external.test.mjs:unresolved-verifies',
    'no-verifies.test.mjs:case-without-verifies',
  ]);
  assert.equal('met' in out || 'verdict' in out, false, 'facts only');
});
