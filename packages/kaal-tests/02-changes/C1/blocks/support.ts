import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const repo = join(import.meta.dirname, '..', '..', '..', '..', '..');

// A block is a need on a supplier. The supplier shows it on its own fixture, with a Case of its own,
// never with kaal-tests' output. The need is met while that supplier Case is present, GREEN and not skipped.
// The supplier Case is named by its guid, read from the Case's own leading frontmatter, so the file may be renamed.
// A supplier that has not yet minted a Case guid is cited by where it states its Case; the block stays RED until it posts the guid.
export function assertSupplierCaseGreen(capability: string, guid: string, what: string): void {
  assert.ok(Number(process.versions.node.split('.')[0]) >= 24, 'the run is on Node >=24');
  const dir = join(repo, 'packages', capability);
  assert.ok(existsSync(dir), `${capability} has a package`);
  const cases = readdirSync(dir, { recursive: true, encoding: 'utf8' })
    .filter((f) => !f.includes('node_modules') && /\.test\.(m?js|ts)$/.test(f) && /test-cases|unit-tests/.test(f))
    .filter((f) => new RegExp(`^\\s*guid:\\s*${guid}\\s*$`, 'm').test(readFileSync(join(dir, f), 'utf8').slice(0, 600)));
  assert.equal(cases.length, 1, `${capability} has one Case for ${what}`);
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  const r = spawnSync(process.execPath, ['--test', '--test-reporter=tap', join(dir, cases[0])], { encoding: 'utf8', env });
  assert.equal(r.status, 0, `the ${capability} Case for ${what} is GREEN`);
  assert.match(r.stdout, /# skipped 0/, `the ${capability} Case ran, it was not skipped`);
  assert.match(r.stdout, /# pass [1-9]/, `the ${capability} Case ran at least one test`);
}

// The supplier has stated that it will have a Case but has not minted its guid yet. The need is open,
// and the failure cites where the supplier states the Case. No file-name guess stands in for the guid.
export function assertSupplierCaseAwaited(capability: string, statedIn: string, what: string): never {
  assert.fail(`${capability} has no Case guid yet for ${what}; it states the Case in ${statedIn}`);
}
