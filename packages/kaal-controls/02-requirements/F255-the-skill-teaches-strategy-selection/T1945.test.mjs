// Case controls/T1945 tests: controls/F255
import assert from 'node:assert/strict';
import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { NOT_PORTABLE, STRATEGIES, parseTree, read, refs, section } from './tree.mjs';
export const id = 'controls/T1945';
export const tests = ['controls/F255'];
export const title = 'strategy-selection.md holds one diagram that reaches the four strategies, says that a directive often needs no strategy without forbidding one, keeps its labels short, names where to read each strategy, and does not copy a reference';
export async function run() {
  assert.ok(existsSync(join(refs, 'strategy-selection.md')), 'references/strategy-selection.md is absent');
  const text = read(join(refs, 'strategy-selection.md'));
  const t = parseTree(text);
  assert.equal(t.error, undefined, t.error);
  const { labels, edges } = t;
  // type and strategy stay independent: the diagram forbids no strategy for a type, and says eligibility is the strategy's own purpose
  assert.ok(edges.some((e) => e.from === 'directive'), 'the directive type leads nowhere in the diagram');
  assert.match(text, /eligib[a-z]* is each strategy's own purpose/i, 'the file does not say that eligibility is each strategy\'s own purpose');
  assert.match(text, /directive[^.\n]*often[^.\n]*no (enforcement )?strategy/i, 'the file does not say that a directive often needs no strategy');
  assert.doesNotMatch(text, /directive[^.\n]*(never|cannot|may not|must not|only)[^.\n]*strateg/i, 'the file forbids a strategy for a directive control');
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
  assert.doesNotMatch(text, NOT_PORTABLE, 'the file depends on a particular control, record or repository path');
  // it points and does not copy
  const own = text.split('\n').map((l) => l.trim()).filter((l) => l.length > 40 && !l.startsWith('#') && !l.startsWith('|'));
  const known = new Set(readdirSync(refs).filter((f) => f.endsWith('.md') && f !== 'strategy-selection.md').flatMap((f) => read(join(refs, f)).split('\n').map((l) => l.trim()).filter((l) => l.length > 40)));
  assert.deepEqual(own.filter((l) => known.has(l)), [], 'a line of the file copies a line of a reference');
}
