// Case controls/T1945 tests: controls/F255
import assert from 'node:assert/strict';
import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { NOT_PORTABLE, STRATEGIES, TYPES, parseTree, read, reach, refs, section, typesOf } from './tree.mjs';
export const id = 'controls/T1945';
export const tests = ['controls/F255'];
export const title = 'strategy-selection.md holds one diagram from the outcome through the four types to the four strategies with no one-to-one mapping, names where to read each strategy, and lists generic scenarios that the diagram supports';
export async function run() {
  assert.ok(existsSync(join(refs, 'strategy-selection.md')), 'references/strategy-selection.md is absent');
  const text = read(join(refs, 'strategy-selection.md'));
  const t = parseTree(text);
  assert.equal(t.error, undefined, t.error);
  const { labels, edges } = t;
  const all = reach(edges, 'start', { dotted: true });
  for (const n of [...TYPES, ...Object.keys(STRATEGIES)]) assert.ok(all.has(n), `${n} is not reachable from start`);
  for (const n of TYPES) assert.ok(edges.some((e) => e.from === 'type' && e.to === n), `type is not joined to ${n}`);
  for (const [n, l] of labels) if (l !== undefined) assert.ok(l.length > 0 && l.length <= 70 && !/[.!?]/.test(l), `the label of ${n} is not a short label`);
  for (const e of edges) if (e.label !== undefined) assert.ok(e.label.length <= 70 && !/[.!?]/.test(e.label), `an edge label of ${e.from} is not short`);
  // type and strategy stay independent: the diagram forbids no strategy for a type, and says eligibility is the strategy's own purpose
  assert.ok(edges.some((e) => e.from === 'directive'), 'the directive type leads nowhere in the diagram');
  assert.match(text, /eligib[a-z]* is each strategy's own purpose/i, 'the file does not say that eligibility is each strategy\'s own purpose');
  assert.match(text, /directive[^.\n]*often[^.\n]*no (enforcement )?strategy/i, 'the file does not say that a directive often needs no strategy');
  assert.doesNotMatch(text, /directive[^.\n]*(never|cannot|may not|must not|only)[^.\n]*strateg/i, 'the file forbids a strategy for a directive control');
  // no one-to-one mapping
  const types = Object.fromEntries(Object.keys(STRATEGIES).map((s) => [s, typesOf(edges, s)]));
  for (const [s, ts] of Object.entries(types)) assert.ok(ts.length >= 1, `${s} is reached from no type`);
  assert.ok(Object.values(types).some((ts) => ts.length >= 2), 'no strategy serves more than one type');
  assert.ok(types.drift.length >= 2, 'drift does not serve more than one type');
  const together = edges.filter((e) => e.dotted && e.from in STRATEGIES && e.to in STRATEGIES);
  assert.ok(together.length >= 1, 'no dotted edge joins two strategies used together');
  // where to read
  const where = section(text, 'Where to read');
  assert.ok(where, 'no section "## Where to read"');
  const bullets = where.split('\n').filter((l) => l.startsWith('- '));
  assert.equal(bullets.length, Object.keys(STRATEGIES).length, 'Where to read does not hold one bullet per strategy');
  const names = { ratchet: 'ratchet', drift: 'drift', mergeroute: 'merge route', trustedsteps: 'trusted steps' };
  for (const [s, file] of Object.entries(STRATEGIES)) {
    const b = bullets.filter((l) => l.toLowerCase().startsWith(`- ${names[s]}:`));
    assert.equal(b.length, 1, `Where to read has not one bullet for ${s}`);
    assert.ok(b[0].includes(`](${file})`), `the bullet of ${s} does not link ${file}`);
    assert.ok(existsSync(join(refs, file)), `${file} does not exist`);
  }
  // scenarios
  const scen = section(text, 'Scenarios');
  assert.ok(scen, 'no section "## Scenarios"');
  const rows = scen.split('\n').filter((l) => l.startsWith('|')).slice(2).map((l) => l.split('|').slice(1, -1).map((c) => c.trim()));
  assert.ok(rows.length >= 5, `${rows.length} scenarios, fewer than five`);
  const used = new Set();
  for (const [, type, strategies] of rows) {
    assert.ok(TYPES.includes(type), `a scenario names the type "${type}"`);
    const ss = strategies.split(',').map((s) => s.trim().replace(/\s+/g, ''));
    for (const s of ss) {
      assert.ok(s in STRATEGIES, `a scenario names the strategy "${s}"`);
      const ok = reach(edges, type).has(s) || ss.some((o) => o !== s && edges.some((e) => e.dotted && e.from === o && e.to === s));
      assert.ok(ok, `the diagram does not lead from ${type} to ${s}`);
      used.add(s);
    }
  }
  assert.ok(used.has('ratchet') && used.has('drift'), 'the scenarios do not cover ratchet and drift');
  assert.ok(rows.some((r) => r[2].includes(',')), 'no scenario uses two strategies');
  assert.doesNotMatch(text, NOT_PORTABLE, 'the file depends on a particular control, record or repository path');
  // it points and does not copy
  const own = text.split('\n').map((l) => l.trim()).filter((l) => l.length > 40 && !l.startsWith('#') && !l.startsWith('|'));
  const known = new Set(readdirSync(refs).filter((f) => f.endsWith('.md') && f !== 'strategy-selection.md').flatMap((f) => read(join(refs, f)).split('\n').map((l) => l.trim()).filter((l) => l.length > 40)));
  assert.deepEqual(own.filter((l) => known.has(l)), [], 'a line of the file copies a line of a reference');
}
