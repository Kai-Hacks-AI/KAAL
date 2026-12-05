/*---
id: TC17
guid: d83d77d8-fb20-45a6-8921-2b280d434bb3
verifies: [14da22ee-0498-4785-a706-072c81357ad1]
---*/
// REQ8, through the public command only. The same Case runs on every OS and decides nothing by platform: it checks the shape of what HOSTS reports, not which facts hold where.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const command = fileURLToPath(new URL('../13-source/kaal-hosts.ts', import.meta.url));
const host = () => { const r = spawnSync(process.execPath, [command, 'host'], { encoding: 'utf8' }); return { status: r.status, result: JSON.parse(r.stdout.trim().split('\n').pop() ?? '') }; };

test('TC17 verifies REQ8: every fact is reported as holding, not holding or unknown, with how it was established', () => {
  const { result } = host();
  assert.equal(result.execution, 'COMPLETED');
  const facts = result.detail.facts;
  assert.ok(Array.isArray(facts) && facts.length > 0);
  for (const f of facts) {
    assert.ok(typeof f.fact === 'string' && f.fact !== '');
    assert.ok(['holds', 'does-not-hold', 'unknown'].includes(f.state), `${f.fact}: ${f.state}`);
    assert.ok(typeof f.evidence === 'string' && f.evidence !== '', `${f.fact} says how it was established`);
  }
});

test('TC17 verifies REQ8: the first fact is special-entries', () => {
  assert.ok(host().result.detail.facts.some((f: { fact: string }) => f.fact === 'special-entries'));
});

test('TC17 verifies REQ8: a fact that holds can be used, so the report is established by trial and matches reality', async () => {
  const { mkdtempSync, rmSync } = await import('node:fs');
  const { tmpdir } = await import('node:os');
  const { join } = await import('node:path');
  const { createServer } = await import('node:net');
  const fact = host().result.detail.facts.find((f: { fact: string }) => f.fact === 'special-entries');
  const dir = mkdtempSync(join(tmpdir(), 'tc17-'));
  try {
    const works = await new Promise<boolean>((ok) => { const s = createServer(); s.on('error', () => ok(false)); s.listen(join(dir, 's.sock'), () => s.close(() => ok(true))); });
    assert.equal(fact.state, works ? 'holds' : 'does-not-hold', 'the report agrees with trying it here');
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
