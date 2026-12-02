// Case release/T1925 tests: release/C267. The retirement of CTL20 meets the acceptance criterion of judgeRetirement (kaal-controls): the baseline is gone, the history is kept, sound and ends at 0.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
export const id = 'release/T1925';
export const tests = ['release/C267'];
export const title = 'CTL20 is retired as judgeRetirement requires: no baseline file, history kept byte for byte, sound, ending at 0; the judge refuses each way of getting it wrong';
const FROZEN = [
  { at: '2026-11-25T12:48Z', change: 'release/C134', from: null, to: 5, removed: [] },
  { at: '2026-11-29T11:05Z', change: 'release/C205', from: 5, to: 4, removed: ['.github/workflows/merge-group-admission.yml'] },
  { at: '2026-11-30T08:14Z', change: 'release/C216', from: 4, to: 3, removed: ['.github/workflows/promotion-source.yml'] },
  { at: '2026-11-30T10:55Z', change: 'release/C224', from: 3, to: 2, removed: ['.github/workflows/change-isolation.yml'] },
  { at: '2026-11-30T13:55Z', change: 'release/C173', from: 2, to: 1, removed: ['.github/workflows/sync-review.yml'] },
  { at: '2026-12-01T06:27Z', change: 'release/C229', from: 1, to: 0, removed: ['.github/workflows/lineage-synchronization.yml'] },
];
export async function run() {
  const { judgeRetirement } = await import(pathToFileURL(join(repo, 'packages/kaal-controls/skills/kaal-controls/scripts/ratchet.mjs')).href);
  const dir = join(repo, 'engineering/release-management/04-controls/CTL20-gate-verify-triggers');
  assert.equal(existsSync(join(dir, 'baseline.json')), false, 'the baseline file is still there');
  assert.doesNotMatch(readFileSync(join(dir, 'CTL20.md'), 'utf8'), /^strategy:\s*ratchet\s*$/m, 'CTL20 still declares the ratchet');
  // byte for byte: the raw file is exactly the six lines as they stood at the C229 line (one JSON object per line, each ending in a newline), and its sha-256 is the one recorded when the ratchet reached zero
  const raw = readFileSync(join(dir, 'history.jsonl'), 'utf8');
  assert.equal(raw, FROZEN.map((l) => `${JSON.stringify(l)}\n`).join(''), 'the history is not the one that stood at the C229 line, byte for byte');
  assert.equal(createHash('sha256').update(raw).digest('hex'), '6bb0e9d876f6b29bbe84db77134d61a6b06048eea2220424f50dcd6c5f98ef75', 'the history differs from the recorded hash');
  const kept = raw.split('\n').filter(Boolean).map((l) => JSON.parse(l));
  assert.equal(judgeRetirement({ base: { baseline: [], history: FROZEN }, head: { history: kept } }).verdict, 'PASS', 'the retirement is not accepted by judgeRetirement');
  const fail = (base, head) => judgeRetirement({ base, head });
  assert.equal(fail({ baseline: ['x'], history: FROZEN }, { history: FROZEN }).reason, 'retired-early');
  assert.equal(fail({ baseline: [], history: FROZEN }, { history: FROZEN.slice(0, 3) }).reason, 'history-removed');
  assert.equal(fail({ baseline: [], history: FROZEN.slice(0, 5) }, { history: FROZEN.slice(0, 5) }).reason, 'history-incomplete');
  const broken = FROZEN.map((l, i) => (i === 3 ? { ...l, from: 9 } : l));
  assert.equal(fail({ baseline: [], history: broken }, { history: broken }).reason, 'history-invalid');
}
