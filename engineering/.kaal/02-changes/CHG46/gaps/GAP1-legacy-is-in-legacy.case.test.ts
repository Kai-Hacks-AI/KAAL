/*---
id: TC634
guid: 79771d6d-0558-4573-936d-f88dd1e84dac
verifies: [b3795e1e-fc2f-4e39-9b4e-bd78687e20c3]
---*/
// Change Test Case of CHG46: it dies with the Change.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const repo = new URL('../../../../../', import.meta.url).pathname;
const at = (...p: string[]) => join(repo, ...p);
const text = (f: string) => readFileSync(f, 'utf8');
const legacy = ['activation.red.mjs', 'bind-group.red.mjs', 'branching-audit.sh', 'branching.md', 'branching.sh', 'change-isolation.sh', 'handler-deferred.red.mjs', 'holds.json', 'lineage.test.ts', 'lineage.ts', 'promotion-source.sh', 'push-check.sh', 'queue-workflows.red.mjs', 'sha256-path.red.mjs'];

test('GAP1: the 14 legacy files are under legacy/engineering-github and none is left in engineering/github', () => {
  for (const f of legacy) {
    assert.ok(existsSync(at('legacy/engineering-github', f)), f + ' is in legacy/engineering-github');
    assert.ok(!existsSync(at('engineering/github', f)), f + ' is not in engineering/github');
  }
});

test('GAP1: no live reference names engineering/github, and every legacy path a live reference names resolves', () => {
  const guard = at('.kaal/config/guard');
  const live = [...(existsSync(guard) ? readdirSync(guard).filter((f) => f.endsWith('.md')).map((f) => join(guard, f)) : []), at('SECURITY.md')].filter(existsSync);
  assert.ok(live.length > 0, 'UNKNOWN: no live reference file found to read');
  for (const f of live) {
    const t = text(f);
    assert.ok(!/engineering\/github\//.test(t), f.slice(repo.length) + ' still names engineering/github/');
    for (const m of t.matchAll(/legacy\/engineering-github\/[\w.\-]*[\w\-]/g)) assert.ok(existsSync(at(m[0])), f.slice(repo.length) + ' names ' + m[0] + ' which does not exist');
  }
});
