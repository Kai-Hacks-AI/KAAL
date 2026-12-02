// Case engineering/T2157 tests: engineering/F108 (Git mechanics stay behind Hosting)
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { CONTROLS } from './fixture.mjs';
export const id = 'engineering/T2157';
export const tests = ['engineering/F108'];
export const title = 'the facts module, the gatherer and the eight entries run no process and name no Git command: Git is read only through Hosting, and a revision Hosting cannot give is UNKNOWN';
const importsOf = (text) => [...text.matchAll(/(?:^|\n)\s*(?:import|export)\b[^'"\n;]*?from\s*(['"])([^'"]+)\1|import\(\s*(['"])([^'"]+)\3\s*\)|require\(\s*(['"])([^'"]+)\5\s*\)/g)].map((m) => m[2] ?? m[4] ?? m[6]);
export function run() {
  const files = existsSync(CONTROLS) ? readdirSync(CONTROLS).filter((n) => /^(phase-facts|gather-commit-facts|run-(limit-plan|observe-plan-red|hold-plan-verdicts|limit-do-turn|hold-do-green|freeze-do-cases|place-refactor|show-refactor-scope))\.mjs$/.test(n)) : [];
  assert.equal(files.length, 10, 'the facts module, the gatherer and the eight entries are not all there: ' + files.join(', '));
  for (const n of files) {
    const text = readFileSync(join(CONTROLS, n), 'utf8');
    for (const s of importsOf(text)) assert.ok(!/^(node:)?(child_process|worker_threads)$|cross-spawn|execa|simple-git|isomorphic-git/.test(s), `${n} starts processes or reads Git itself (${s})`);
    assert.ok(!/\b(spawn|spawnSync|exec|execSync|execFile|execFileSync)\s*\(/.test(text), `${n} calls a process function`);
    assert.ok(!/['"]git['"]|\bgit\s+(log|diff|rev-list|show|cat-file|ls-tree|rev-parse)\b/.test(text), `${n} names a Git command: Git mechanics belong to Hosting`);
  }
  const gather = readFileSync(join(CONTROLS, 'gather-commit-facts.mjs'), 'utf8') + readFileSync(join(CONTROLS, 'phase-facts.mjs'), 'utf8');
  assert.ok(importsOf(gather).some((s) => /kaal-hosting/.test(s)), 'the facts are not read through Hosting');
}
