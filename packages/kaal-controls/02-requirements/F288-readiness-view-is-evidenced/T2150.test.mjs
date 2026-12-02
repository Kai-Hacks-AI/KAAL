// Case controls/T2150 tests: controls/F288
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
const repo = join(pkg, '..', '..');
const file = join(pkg, '03-architecture/A240-npmjs-readiness/readiness.md');
export const id = 'controls/T2150';
export const tests = ['controls/F288'];
const STRATEGIES = ['Controls', 'Ratchet', 'Drift', 'Routing', 'Assignment', 'Approve', 'Inspect', 'Dispatch'];
const MILESTONES = ['Defined', 'Library', 'Self-adopted', 'Proven'];
const STATUSES = ['Complete', 'Partial', 'Planned', 'Pending', 'Not started', 'Not required', 'Unverified'];
const rows = (text) => text.split('\n').filter((l) => /^\|/.test(l)).map((l) => l.replace(/^\||\|\s*$/g, '').split('|').map((c) => c.trim()));
export const title = 'every cell starts with one status from the set, Complete and Partial cite a file path, Planned cites a pull request or a collector, and the rest say why';
export async function run() {
  assert.ok(existsSync(file), 'readiness.md is absent');
  const table = rows(readFileSync(file, 'utf8')).filter((r) => STRATEGIES.includes(r[0]));
  assert.equal(table.length, 8, 'readiness.md does not hold the eight rows');
  for (const r of table) for (const [i, cell] of r.slice(1).entries()) {
    const where = `${r[0]} / ${MILESTONES[i]}`;
    const m = cell.match(/^([A-Za-z -]+?):\s*(.+)$/);
    assert.ok(m && STATUSES.includes(m[1]), `${where}: the cell does not start with a status and a colon`);
    const [, status, evidence] = m;
    if (status === 'Complete' || status === 'Partial') assert.match(evidence, /`[^`]*\/[^`]*`/, `${where}: ${status} cites no file path`);
    else if (status === 'Planned') assert.match(evidence, /#\d+|collector /, `${where}: Planned cites no pull request or collector`);
    else assert.ok(evidence.split(/\s+/).length >= 3, `${where}: ${status} does not say why`);
  }
}
