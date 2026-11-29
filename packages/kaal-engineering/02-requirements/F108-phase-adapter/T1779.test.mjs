// Case engineering/T1779 tests: engineering/F108 (the cut of change/C270 F93)
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { CONTROLS } from './fixture.mjs';
export const id = 'engineering/T1779';
export const tests = ['engineering/F108'];
export const title = 'Testing imports no control, ratchet or judge, and no entry or judge of the step controls imports Testing: the facts travel as data';
const ROOT = new URL('../../../', import.meta.url).pathname;
const walk = (dir) => readdirSync(dir).flatMap((n) => (n === 'node_modules' || n === '.git' ? [] : statSync(join(dir, n)).isDirectory() ? walk(join(dir, n)) : [join(dir, n)]));
const importsOf = (text) => [...text.matchAll(/(?:^|\n)\s*(?:import|export)\b[^'"\n;]*?from\s*(['"])([^'"]+)\1|import\(\s*(['"])([^'"]+)\3\s*\)/g)].map((m) => m[2] ?? m[4]);
export function run() {
  // The adapter exists: otherwise nothing is cut.
  const entries = existsSync(CONTROLS) ? readdirSync(CONTROLS).filter((n) => /^run-(limit-plan|observe-plan-red|hold-plan-verdicts|limit-do-turn|hold-do-green|freeze-do-cases|place-refactor|show-refactor-scope)\.mjs$/.test(n)) : [];
  assert.equal(entries.length, 8, 'the eight entries of the step controls are not all there: ' + entries.join(', '));
  assert.ok(existsSync(join(CONTROLS, 'phase-facts.mjs')) && existsSync(join(CONTROLS, 'gather-commit-facts.mjs')), 'the facts module or its command is absent');
  // Testing depends on no control, no ratchet and no judge of Change.
  const testing = walk(join(ROOT, 'kaal-testing')).filter((f) => /\.(mjs|js|json)$/.test(f) && !/\/(test|02-learnings)\//.test(f));
  assert.ok(testing.length > 5, 'Testing was not found');
  for (const f of testing) {
    const text = readFileSync(f, 'utf8');
    const specs = f.endsWith('.json') ? Object.keys({ ...JSON.parse(text).dependencies, ...JSON.parse(text).peerDependencies }) : importsOf(text);
    for (const s of specs) assert.ok(!/kaal-controls|kaal-change|ratchet|judge/i.test(s), `${f.slice(ROOT.length)} depends on ${s}`);
  }
  // No entry and no judge reads Testing: the observation arrives as data in a file.
  const judges = existsSync(join(ROOT, 'kaal-change/lib')) ? walk(join(ROOT, 'kaal-change/lib')).filter((f) => f.endsWith('.mjs')) : [];
  for (const f of [...entries.map((n) => join(CONTROLS, n)), ...judges]) {
    for (const s of importsOf(readFileSync(f, 'utf8'))) assert.ok(!/kaal-testing/.test(s), `${f.slice(ROOT.length)} imports Testing (${s})`);
  }
}
