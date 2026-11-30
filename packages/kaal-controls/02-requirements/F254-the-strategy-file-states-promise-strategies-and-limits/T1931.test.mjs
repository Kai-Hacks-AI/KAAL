// Case controls/T1931 tests: controls/F254
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const pkg = fileURLToPath(import.meta.url).split('/02-requirements/')[0];
const FILE = join(pkg, 'STRATEGY.md');
export const id = 'controls/T1931';
export const tests = ['controls/F254'];
export const title = 'STRATEGY.md names the four types, directive, preventive, detective and corrective, the strategies that Controls owns entirely, ratchet, drift, allowed-red, merge-route and trusted-steps, each one line linking to the Skill reference that exists, a lifecycle that SOAK governs and that makes SOAK neither a type nor a strategy, and what the package never does';
const WANT = { ratchet: 'adoption', drift: 'drift', 'allowed-red': 'tdd', 'merge-route': 'merge-route', 'trusted-steps': 'trusted-steps' };
export async function run() {
  assert.ok(existsSync(FILE), 'STRATEGY.md is absent at the package root');
  const body = readFileSync(FILE, 'utf8');
  const section = (name) => (body.split(new RegExp(`^## ${name}$`, 'm'))[1] ?? '').split(/^## /m)[0].trim();
  const lines = (name) => section(name).split('\n').map((l) => l.trim()).filter(Boolean);
  // the four types, in order, one line each
  const types = lines('Types');
  assert.equal(types.length, 4, 'Types is not exactly four lines');
  assert.deepEqual(types.map((l) => /^- \*\*(\w+)\*\*/.exec(l)?.[1]), ['directive', 'preventive', 'detective', 'corrective'], 'Types are not directive, preventive, detective and corrective, each a bullet');
  assert.match(types[0], /Intent/, 'the directive line does not say it points at an Intent');
  assert.match(types[0], /has:/, 'the directive line does not name has:');
  assert.match(types[3], /carried out as a Change/i, 'the corrective line does not say it is carried out as a Change');
  assert.match(types[3], /never by Controls/i, 'the corrective line does not say Controls never carries it out');
  // the strategies that Controls owns entirely, each linked to a reference that exists
  const strategies = lines('Strategies');
  assert.ok(strategies.every((l) => l.startsWith('- ')), 'Strategies has a line that is not a bullet');
  const names = [];
  for (const line of strategies) {
    const m = /^- \*\*([\w-]+)\*\*[^[\n]*\[[^\]]+\]\(([^)\s]+)\)\.?$/.exec(line);
    assert.ok(m, `the line is not one strategy with one link: ${line}`);
    names.push(m[1]);
    const want = `skills/kaal-controls/references/${WANT[m[1]]}.md`;
    assert.equal(m[2], want, `${m[1]} does not link to its Skill reference ${want}`);
    assert.ok(existsSync(join(pkg, m[2])), `${m[2]} does not exist`);
  }
  assert.deepEqual([...names].sort(), Object.keys(WANT).sort(), 'the strategies are not exactly ratchet, drift, allowed-red, merge-route and trusted-steps');
  // SOAK governs the lifecycle and is neither a type nor a strategy
  const life = section('Lifecycle');
  for (const term of ['off', 'advisory', 'on', 'SOAK']) assert.ok(life.includes(term), `Lifecycle does not name ${term}`);
  assert.match(life, /SOAK[^.]*(governs|decides)/i, 'Lifecycle does not say SOAK governs the move to on');
  assert.match(life, /SOAK[^.]*(neither a type nor|not a type)/i, 'Lifecycle does not say SOAK is not a type');
  assert.ok(![...types, ...strategies].some((l) => /soak/i.test(l)), 'SOAK is listed as a type or a strategy');
  assert.ok(![...strategies].some((l) => /\btdd\b/i.test(l.replace(/\(skills[^)]*\)/, ''))), 'tdd is listed as a strategy of Controls');
  // what the package never does
  const never = lines('Never');
  assert.ok(never.length >= 3 && never.every((l) => l.startsWith('- ')), 'Never is not a list of at least three bullets');
  const text = never.join('\n');
  assert.match(text, /\brun a Case\b/i, 'Never does not say the package never runs a Case');
  assert.match(text, /aggregate list/i, 'Never does not say the package keeps no aggregate list');
  assert.match(text, /where it runs/i, 'Never does not say the package does not know where it runs');
}
