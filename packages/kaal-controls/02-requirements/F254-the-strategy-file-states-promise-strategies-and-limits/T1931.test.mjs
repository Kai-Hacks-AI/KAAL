// Case controls/T1931 tests: controls/F254
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
const FILE = join(pkg, 'STRATEGY.md');
export const id = 'controls/T1931';
export const tests = ['controls/F254'];
export const title = 'the strategies of STRATEGY.md are ratchet, drift, tdd and soak, each one line linking to the Skill reference that exists, and Never says the package never runs a Case, never keeps an aggregate list and never knows where it runs';
export async function run() {
  assert.ok(existsSync(FILE), 'STRATEGY.md is absent at the package root');
  const body = readFileSync(FILE, 'utf8');
  const section = (name) => (body.split(new RegExp(`^## ${name}$`, 'm'))[1] ?? '').split(/^## /m)[0].trim();
  const strategies = section('Strategies').split('\n').map((l) => l.trim()).filter(Boolean);
  assert.ok(strategies.every((l) => l.startsWith('- ')), 'Strategies has a line that is not a bullet');
  const names = [];
  for (const line of strategies) {
    const m = /^- \*\*(\w+)\*\*[^[\n]*\[[^\]]+\]\(([^)\s]+)\)\.?$/.exec(line);
    assert.ok(m, `the line is not one strategy with one link: ${line}`);
    names.push(m[1]);
    const want = `skills/kaal-controls/references/${m[1] === 'ratchet' ? 'adoption' : m[1]}.md`;
    assert.equal(m[2], want, `${m[1]} does not link to its Skill reference ${want}`);
    assert.ok(existsSync(join(pkg, m[2])), `${m[2]} does not exist`);
  }
  assert.deepEqual([...names].sort(), ['drift', 'ratchet', 'soak', 'tdd'], 'the strategies are not exactly ratchet, drift, tdd and soak');
  const never = section('Never').split('\n').map((l) => l.trim()).filter(Boolean);
  assert.ok(never.length >= 3 && never.every((l) => l.startsWith('- ')), 'Never is not a list of at least three bullets');
  const text = never.join('\n');
  assert.match(text, /\brun a Case\b/i, 'Never does not say the package never runs a Case');
  assert.match(text, /aggregate list/i, 'Never does not say the package keeps no aggregate list');
  assert.match(text, /where it runs/i, 'Never does not say the package does not know where it runs');
  assert.ok(dirname(FILE) === pkg);
}
