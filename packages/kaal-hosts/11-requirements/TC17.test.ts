/*---
id: TC17
guid: d83d77d8-fb20-45a6-8921-2b280d434bb3
verifies: [14da22ee-0498-4785-a706-072c81357ad1]
hosts:
  abstraction: os
target: [real]
---*/
// REQ8, through the public library function `observeHost` only. The same Case runs on every OS and decides nothing by platform: it checks the shape of what HOSTS reports, not which facts hold where.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { observeHost } from '@kaihacksai/kaal-hosts';

// The environment is the process's own for the call and restored after it: a Case that takes a tool or the temporary folder away does so for one call.
async function host(env: Record<string, string> = {}) {
  const before = Object.fromEntries(Object.keys(env).map((k) => [k, process.env[k]]));
  Object.assign(process.env, env);
  try { const result = await observeHost(); return { result }; }
  finally { for (const [k, v] of Object.entries(before)) { if (v === undefined) delete process.env[k]; else process.env[k] = v; } }
}

test('TC17 verifies REQ8: every fact is reported as holding, not holding or unknown, with how it was established', async () => {
  const { result } = await host();
  const facts = result.detail.facts;
  assert.ok(Array.isArray(facts) && facts.length > 0);
  for (const f of facts) {
    assert.ok(typeof f.fact === 'string' && f.fact !== '');
    assert.ok(['holds', 'does-not-hold', 'unknown'].includes(f.state), `${f.fact}: ${f.state}`);
    assert.ok(typeof f.evidence === 'string' && f.evidence !== '', `${f.fact} says how it was established`);
  }
});

test('TC17 verifies REQ8: special-entries names both a FIFO and a socket, each with its own state and evidence', async () => {
  const fact = (await host()).result.detail.facts.find((f: { fact: string }) => f.fact === 'special-entries');
  assert.ok(fact, 'special-entries is reported');
  for (const part of ['fifo', 'socket']) {
    assert.ok(['holds', 'does-not-hold', 'unknown'].includes(fact[part]?.state), `${part} has a state`);
    assert.ok(typeof fact[part]?.evidence === 'string' && fact[part].evidence !== '', `${part} says how it was established`);
  }
  const states = [fact.fifo.state, fact.socket.state];
  const expected = states.every((s) => s === 'holds') ? 'holds' : states.includes('does-not-hold') ? 'does-not-hold' : 'unknown';
  assert.equal(fact.state, expected, 'the fact is the combination of both parts: a half-established fact is unknown');
});

// The Case tries the same two things itself. Where its own trial cannot be carried out here, HOSTS must say unknown as well, and that agreement is GREEN: unknown is the correct answer of a host that cannot tell, not missing evidence of the Case.
type Trial = 'holds' | 'does-not-hold' | 'inconclusive';
async function trySocket(dir: string): Promise<Trial> {
  const { createServer } = await import('node:net');
  return new Promise((ok) => {
    const s = createServer();
    s.on('error', (e: NodeJS.ErrnoException) => ok(['EOPNOTSUPP', 'ENOTSUP', 'EAFNOSUPPORT', 'EPROTONOSUPPORT', 'ENOSYS', 'EPERM'].includes(e.code ?? '') ? 'does-not-hold' : 'inconclusive'));
    s.listen(join(dir, 's.sock'), () => s.close(() => ok('holds')));
  });
}
function tryFifo(dir: string): Trial {
  const r = spawnSync('mkfifo', [join(dir, 'f')], { encoding: 'utf8' });
  if (r.error) return 'inconclusive';
  if (r.status === 0) { try { return statSync(join(dir, 'f')).isFIFO() ? 'holds' : 'inconclusive'; } catch { return 'inconclusive'; } } // a runner's mkfifo can answer 0 and make no file: that shows nothing
  return /not supported|not implemented|operation not permitted/i.test(r.stderr) ? 'does-not-hold' : 'inconclusive';
}

test('TC17 verifies REQ8: each part of special-entries agrees with trying it here, an inconclusive trial included', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'tc17-'));
  try {
    const fact = (await host()).result.detail.facts.find((f: { fact: string }) => f.fact === 'special-entries');
    const trials: [string, Trial][] = [['socket', await trySocket(dir)], ['fifo', tryFifo(dir)]];
    for (const [part, trial] of trials) {
      const expected = trial === 'inconclusive' ? 'unknown' : trial;
      assert.equal(fact[part].state, expected, `${part}: HOSTS must report what trying it here shows, unknown where the trial cannot say, never the opposite of a conclusive trial`);
    }
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('TC17 verifies REQ8: the result follows the evidence, UNKNOWN when any fact is unknown and a pass only when every fact is established', async () => {
  const r = await host();
  const incomplete = r.result.detail.facts.some((f: { state: string }) => f.state === 'unknown');
  assert.equal(r.result.outcome, incomplete ? 'UNKNOWN' : 'PASS');
});

test('TC17 verifies REQ8: without mkfifo the FIFO is unknown, never absent, and the result is UNKNOWN', async () => {
  // An empty PATH makes mkfifo unrunnable on every OS. That is not evidence of a host without FIFOs.
  const r = await host({ PATH: '', Path: '' });
  const fact = r.result.detail.facts.find((f: { fact: string }) => f.fact === 'special-entries');
  assert.equal(fact.fifo.state, 'unknown');
  assert.equal(fact.state, 'unknown', 'a half-established fact is unknown');
  assert.equal(r.result.outcome, 'UNKNOWN');
});

test('TC17 verifies REQ8: with no usable temporary folder every trial is unknown and the result is UNKNOWN', async () => {
  const nowhere = join(tmpdir(), 'tc17-no-such-folder', 'deeper');
  const r = await host({ TMPDIR: nowhere, TMP: nowhere, TEMP: nowhere });
  const fact = r.result.detail.facts.find((f: { fact: string }) => f.fact === 'special-entries');
  assert.equal(fact.fifo.state, 'unknown');
  assert.equal(fact.socket.state, 'unknown');
  assert.equal(fact.state, 'unknown');
  assert.equal(r.result.outcome, 'UNKNOWN');
});
