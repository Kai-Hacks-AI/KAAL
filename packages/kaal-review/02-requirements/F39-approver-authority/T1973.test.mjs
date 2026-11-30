// Case review/T1973 tests: review/F39. Placement observes the Cases a Change lists as planned red through the shared contract (kaal-change/planned-red@1): an assertion that fails is observed RED and held, a Case that cannot load or throws otherwise is UNKNOWN and a finding, an unlisted red is a finding, and a register that names another Change is refused. The package runner skips nothing.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const id = 'review/T1973';
export const tests = ['review/F39'];
export const title = 'the placement lane observes a listed Case red when an assertion fails, names it held with its Change, and reports a listed Case that errors, an unlisted red Case, a green listed Case and a register of another Change';
const root = fileURLToPath(new URL('../../', import.meta.url));
const SCHEMA = 'kaal-change/planned-red@1';
const ASSERT = "import assert from 'node:assert/strict';\nexport async function run() { assert.equal(1, 2, 'red'); }\n";
const ERROR = "export async function run() { null.boom; }\n";
const GREEN = 'export async function run() {}\n';

const repo = (() => { let d = root; for (let i = 0; i < 6; i += 1, d = dirname(d)) if (existsSync(join(d, 'engineering/placement/lane/lane.mjs'))) return d; throw new Error('missing: the placement lane of the repository'); })();
const KEY = (path) => `test/cases.test.mjs > Cases > ${path}`;

// A fixture package: the runner of this package, one Change that implements an Intent, one Requirement that serves it, and the given Cases.
function lane(cases, entries, reference = 'review/C900') {
  const dir = mkdtempSync(join(tmpdir(), 'review-lane-'));
  try {
    const put = (path, text) => { mkdirSync(dirname(join(dir, path)), { recursive: true }); writeFileSync(join(dir, path), text); };
    mkdirSync(join(dir, 'test')); copyFileSync(join(root, 'test/cases.test.mjs'), join(dir, 'test/cases.test.mjs'));
    put('00-changes/C900-a/C900.md', '---\nid: review/C900\nimplements: [review/I90]\n---\n');
    put('02-requirements/F90-a/F90.md', '---\nid: review/F90\nserves: [review/I90]\n---\n');
    for (const [name, body] of Object.entries(cases)) put(`02-requirements/F90-a/${name}.test.mjs`, `export const tests = ['review/F90'];\n${body}`);
    put('00-changes/C900-a/planned-red.json', JSON.stringify({ schema: SCHEMA, entries: entries.map((n) => ({ id: KEY(`02-requirements/F90-a/${n}.test.mjs`), reference })) }));
    const r = spawnSync(process.execPath, [join(repo, 'engineering/placement/lane/lane.mjs'), '--root', dir], { encoding: 'utf8', env: { ...process.env, NODE_TEST_CONTEXT: undefined } });
    return { status: r.status, out: `${r.stdout}${r.stderr}` };
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

export async function run() {
  const held = lane({ T9001: ASSERT }, ['T9001']);
  assert.equal(held.status, 0, `an assertion that fails, listed by its Change, is held: ${held.out}`);
  assert.match(held.out, /held \(planned RED\): .*T9001\.test\.mjs \[review\/C900\]/, 'the held Case is not named with its Change');

  const errored = lane({ T9001: ERROR }, ['T9001']);
  assert.equal(errored.status, 1, 'a listed Case that errors instead of failing an assertion is not held');
  assert.match(errored.out, /finding: error:/, 'an error is UNKNOWN, never observed RED');

  const unlisted = lane({ T9001: ASSERT, T9002: ASSERT }, ['T9001']);
  assert.equal(unlisted.status, 1, 'a red Case no Change lists is not held');
  assert.match(unlisted.out, /finding: red:.*T9002/, 'the unlisted red Case is not named');

  const green = lane({ T9001: GREEN }, ['T9001']);
  assert.equal(green.status, 1, 'a listed Case that is green is stale');
  assert.match(green.out, /finding: green:/, 'a green listed Case is not reported');

  const other = lane({ T9001: ASSERT }, ['T9001'], 'review/C901');
  assert.equal(other.status, 2, 'a register that names another Change than the one that holds it is refused');
}
