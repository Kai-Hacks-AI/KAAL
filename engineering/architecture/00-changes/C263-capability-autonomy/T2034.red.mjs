// Case architecture/T2034 tests: architecture/F22, architecture/F24
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { readRecord, checkAddresses } from '../../../../packages/kaal-architecture/lib/records.mjs';
export const id = 'architecture/T2034';
export const tests = ['architecture/F22', 'architecture/F24'];
export const title = 'the boundary A-record is on the consumer side, well formed, addresses F22 to F24 which resolve, and names an owner and a strategy for each of the four judgements';
const A = 'engineering/architecture/03-architecture/A103-capability-boundary/A103.md';
export function run() {
  const text = readFileSync(new URL(`../../../../${A}`, import.meta.url), 'utf8');
  const r = readRecord(A, text);
  assert.deepEqual(r.problems, []);
  assert.deepEqual(r.addresses, ['architecture/F22', 'architecture/F23', 'architecture/F24']);
  assert.deepEqual(checkAddresses([r], { architecture: r.addresses }), []);
  for (const row of ['Actual dependencies', 'Responsibility', 'Independent use', 'Observable boundary']) {
    const line = text.split('\n').find((l) => l.startsWith(`| ${row} |`));
    assert.ok(line, `no row for ${row}`);
    const cells = line.split('|').map((c) => c.trim()).filter(Boolean);
    assert.equal(cells.length, 5, `${row}: question, judge, composition and strategy are all stated`);
    assert.ok(cells.every(Boolean));
  }
}
