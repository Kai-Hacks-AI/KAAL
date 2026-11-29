// Case controls/T1821 tests: controls/F244. Acceptance evidence of C186, not an enduring rule: parked RED in the PLAN, removed by the DO with its result recorded in change.md.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
const ADAPTER = join(repo, 'packages/kaal-engineering/13-source/controls/soak.mjs');
const FILE = join(repo, 'engineering/release-management/00-changes/C153-replace-pull-request-target/evidence/check-4.md');
export const id = 'controls/T1821';
export const tests = ['controls/F244'];
export const title = 'the real counting tables of check 4 replayed through the adapter: every counted row is a proven run, the counts equal Release\'s own, the disagreements are listed and counted nowhere, and feeding the natural agreements as well would over-count the provoked failures';
export async function run() {
  assert.ok(existsSync(ADAPTER), 'soak.mjs is absent');
  assert.ok(existsSync(FILE), 'the check 4 evidence file is absent');
  const { soakCount } = await import(pathToFileURL(ADAPTER).href);
  const text = readFileSync(FILE, 'utf8');
  const section = (title) => { const m = text.match(new RegExp(`^## ${title}[^\\n]*\\n([\\s\\S]*?)(?=^## |$(?![\\s\\S]))`, 'm')); assert.ok(m, `no section ${title}`); return m[1]; };
  const rows = (body) => body.split('\n').filter((l) => /^\| (kaal|probe|wire)\//.test(l)).map((l) => l.split('|').slice(1, -1).map((c) => c.trim()));
  const CTL = { origin: 'release/CTL40', 'head evidence': 'release/CTL41' };
  // columns: branch, pull request, sha, run, entry, verdict, old check [, why]
  const toRuns = (list, entry) => list.filter((c) => c[4] === entry).map((c) => ({ run: c[3], sha: c[2], verdict: c[5], reference: c[6] === 'success' ? 'success' : c[6] === 'failure' ? 'failure' : undefined }));
  const A = rows(section('Counting A')), P = rows(section('Counting P')), D = rows(section('Inspected and not counted')), N = rows(section('Natural agreements'));
  assert.ok(A.length >= 20 && P.length >= 6 && D.length >= 6 && N.length >= 3, 'the tables are not what the Case reads');
  for (const [entry, control] of Object.entries(CTL)) {
    const own = soakCount({ id: control, runs: [...toRuns(A, entry), ...toRuns(P, entry)], required: { A: 5, P: 3 } });
    assert.equal(own.counts.A, 10, `${control} A`); assert.equal(own.counts.P, 3, `${control} P`); assert.equal(own.ready, true);
    assert.deepEqual([own.disagreements, own.unproven, own.uncounted], [[], [], []]);
  }
  // The "Inspected and not counted" rows are the disagreements: the library's notion of agreement must say so too.
  const dis = soakCount({ id: CTL.origin, runs: toRuns(D, 'origin'), required: { A: 5, P: 3 } });
  assert.deepEqual([dis.counts, dis.disagreements.length], [{ A: 0, P: 0 }, 6], 'the six disagreements are listed and count nowhere');
  // What the runs cannot tell: provoked or found by chance. The natural agreements look like provoked failures.
  const natural = soakCount({ id: CTL.origin === '' ? '' : CTL['head evidence'], runs: [...toRuns(P, 'head evidence'), ...toRuns(N, 'head evidence')], required: { A: 5, P: 3 } });
  assert.equal(natural.counts.P, 6, 'without the fact of provocation, the natural agreements double the provoked count');
}
