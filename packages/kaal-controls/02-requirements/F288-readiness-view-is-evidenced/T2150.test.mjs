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
const BASS = ['AGENTS.md', 'Skill', 'Scripts'];
const tables = (text) => text.split(/\n\s*\n/).map((b) => rows(b).filter((r) => !/^-+$/.test(r[0].replace(/\s|:/g, '')))).filter((t) => t.length);
const rows = (text) => text.split('\n').filter((l) => /^\|/.test(l)).map((l) => l.replace(/^\||\|\s*$/g, '').split('|').map((c) => c.trim()));
export const title = 'every cell of both tables starts with one status from the set, Complete and Partial cite a file path, Planned cites a pull request or a collector, and the rest say why';
export async function run() {
  assert.ok(existsSync(file), 'readiness.md is absent');
  const all = tables(readFileSync(file, 'utf8'));
  assert.equal(all.length, 2, 'readiness.md does not hold two tables');
  for (const t of all) {
    assert.equal(t.length, 9, 'a table does not hold its header and the eight rows');
    for (const r of t.slice(1)) for (const [i, cell] of r.slice(1).entries()) {
      const where = `${r[0]} / ${t[0][i + 1]}`;
      const m = cell.match(/^([A-Za-z -]+?):\s*(.+)$/);
      assert.ok(m && STATUSES.includes(m[1]), `${where}: the cell does not start with a status and a colon`);
      const [, status, evidence] = m;
      if (status === 'Complete' || status === 'Partial') assert.match(evidence, /`[^`]*\/[^`]*`/, `${where}: ${status} cites no file path`);
      else if (status === 'Planned') assert.match(evidence, /#\d+|collector /, `${where}: Planned cites no pull request or collector`);
      else assert.ok(evidence.split(/\s+/).length >= 3, `${where}: ${status} does not say why`);
    }
  }
}
