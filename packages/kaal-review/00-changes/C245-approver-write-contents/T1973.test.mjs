// Case review/T1973 tests: review/F39. The package runner skips only a Case that a Change's own planned-red register lists, and skipping is not evidence: each listed Case is run here and must be red.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const id = 'review/T1973';
export const tests = ['review/F39'];
export const title = 'the package runner names a listed Case as held elsewhere with its Change, never skips an unlisted Case, and every Case a register lists is observed red when run';
const root = fileURLToPath(new URL('../../', import.meta.url));
const red = "export async function run() { throw new Error('red'); }\n";

export async function run() {
  // The runner in a fixture package: one Case listed by its Change, one not listed.
  const dir = mkdtempSync(join(tmpdir(), 'review-runner-'));
  try {
    mkdirSync(join(dir, 'test')); mkdirSync(join(dir, '00-changes/C900-a'), { recursive: true });
    copyFileSync(join(root, 'test/cases.test.mjs'), join(dir, 'test/cases.test.mjs'));
    writeFileSync(join(dir, '00-changes/C900-a/T9001.test.mjs'), red);
    writeFileSync(join(dir, '00-changes/C900-a/T9002.test.mjs'), red);
    writeFileSync(join(dir, '00-changes/C900-a/planned-red.json'), JSON.stringify({ schema: 'kaal-change/planned-red@1', entries: [{ id: 'test/cases.test.mjs > Cases > 00-changes/C900-a/T9001.test.mjs', reference: 'review/C900' }] }));
    const out = spawnSync(process.execPath, ['--test', '--test-reporter=tap', join(dir, 'test/cases.test.mjs')], { encoding: 'utf8', env: { ...process.env, NODE_TEST_CONTEXT: undefined } }).stdout;
    assert.match(out, /# SKIP held elsewhere by review\/C900/, 'a listed Case is not named as held elsewhere with its Change');
    assert.match(out, /not ok \d+ - 00-changes\/C900-a\/T9002\.test\.mjs/, 'an unlisted red Case was skipped or passed');
    assert.doesNotMatch(out, /not ok \d+ - 00-changes\/C900-a\/T9001\.test\.mjs/, 'the listed Case was run by the package runner');
  } finally { rmSync(dir, { recursive: true, force: true }); }

  // Skipping is not evidence: each Case the registers of this package list is run here and is red.
  const registers = [];
  const walk = (d) => { for (const n of readdirSync(d)) { const p = join(d, n); if (statSync(p).isDirectory()) { if (n !== 'node_modules') walk(p); } else if (n === 'planned-red.json') registers.push(p); } };
  walk(root);
  const PREFIX = 'test/cases.test.mjs > Cases > ';
  for (const reg of registers) {
    for (const e of JSON.parse(readFileSync(reg, 'utf8')).entries ?? []) {
      assert.ok(e.id.startsWith(PREFIX), `${e.id} is not a Case of this package's runner`);
      const file = join(root, e.id.slice(PREFIX.length));
      assert.ok(existsSync(file), `${e.id} lists a Case that does not exist`);
      let failed = false;
      try { await (await import(pathToFileURL(file).href)).run(); } catch { failed = true; }
      assert.ok(failed, `${e.id} is listed as planned red but passes`);
    }
  }
}
