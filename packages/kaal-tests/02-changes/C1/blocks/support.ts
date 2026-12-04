import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import type { TestContext } from 'node:test';
import { join } from 'node:path';

// KAAL_TESTS_SUPPLIER_ROOT names the folder that holds `packages/`; unset, it is the repository.
const repo = process.env.KAAL_TESTS_SUPPLIER_ROOT ?? join(import.meta.dirname, '..', '..', '..', '..', '..');

// A block is a need on a supplier. The supplier shows it on its own fixture, with a Case of its own,
// never with kaal-tests' output. The need is met while that supplier Case is present, GREEN and not skipped.
// The supplier Case is named by its guid, read from the Case's own leading frontmatter, so the file may be renamed.
// When the supplier declares dependencies that are not installed, its Case cannot run: nothing is observed, so the
// block Case is skipped (UNKNOWN), never RED and never a pass. A present, runnable Case that fails is still RED.
export function assertSupplierCaseGreen(capability: string, guid: string, what: string, t: TestContext): void {
  assert.ok(Number(process.versions.node.split('.')[0]) >= 24, 'the run is on Node >=24');
  const dir = join(repo, 'packages', capability);
  assert.ok(existsSync(dir), `${capability} has a package`);
  const cases = readdirSync(dir, { recursive: true, encoding: 'utf8' })
    .filter((f) => !f.includes('node_modules') && /\.test\.(m?js|ts)$/.test(f) && /test-cases|unit-tests/.test(f))
    .filter((f) => new RegExp(`^\\s*guid:\\s*${guid}\\s*$`, 'm').test(readFileSync(join(dir, f), 'utf8').slice(0, 600)));
  assert.equal(cases.length, 1, `${capability} has one Case for ${what}`);
  if (dependenciesMissing(dir)) return t.skip(`UNKNOWN: ${capability} declares dependencies that are not installed`);
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  const r = spawnSync(process.execPath, ['--test', '--test-reporter=tap', join(dir, cases[0])], { encoding: 'utf8', env });
  assert.equal(r.status, 0, `the ${capability} Case for ${what} is GREEN`);
  assert.match(r.stdout, /# skipped 0/, `the ${capability} Case ran, it was not skipped`);
  assert.match(r.stdout, /# pass [1-9]/, `the ${capability} Case ran at least one test`);
}

// A declared dependency is available only when it is installed (its own folder holds a package.json), in the supplier or at the root.
// An empty or unrelated node_modules, or an empty folder named after the dependency, does not count.
function dependenciesMissing(dir: string): boolean {
  const manifest = join(dir, 'package.json');
  if (!existsSync(manifest)) return false;
  const pkg = JSON.parse(readFileSync(manifest, 'utf8'));
  const declared = Object.keys({ ...pkg.dependencies, ...pkg.devDependencies });
  return declared.some((name) => !existsSync(join(dir, 'node_modules', name, 'package.json')) && !existsSync(join(repo, 'node_modules', name, 'package.json')));
}
