/*---
id: TC8
guid: e23d07a0-94f4-4c91-87ab-a164231e3a0f
verifies: [43e4d4db-2a96-48f7-9fd7-7aac4584143a]
---*/
// Change Case of CHG1, immutability only: no actor can update, delete or force-move a release tag. It does not read the authorized Publisher
// and does not judge who may create a tag (TC1). It reads facts and changes nothing. PACKAGES reads its outcome through the Observer's report.
// Input: KAAL_RULESETS_EXPORT, a JSON array of ruleset details (GET /repos/{owner}/{repo}/rulesets/{id}). No input is UNKNOWN, never RED.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

type Ruleset = { target?: string; enforcement?: string; conditions?: { ref_name?: { include?: string[]; exclude?: string[] } }; bypass_actors?: unknown[]; rules?: { type: string }[] };

const toRegExp = (glob: string) => new RegExp('^' + glob.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '[^/]*') + '$');
const matches = (patterns: string[] | undefined, ref: string) => (patterns ?? []).some((p) => toRegExp(p).test(ref));

test('GAP2: no actor can update, delete or force-move a release tag', (t) => {
  const unknown = (why: string) => t.skip(`UNKNOWN: ${why}`);
  const policyPath = new URL('../../../config/publishing.json', import.meta.url);
  let pattern: unknown;
  try { pattern = JSON.parse(readFileSync(policyPath, 'utf8'))?.github?.releaseTagPattern; } catch { return unknown('the publishing policy is unreadable'); }
  if (typeof pattern !== 'string' || !pattern.startsWith('refs/tags/')) return unknown('the policy states no release tag pattern');
  const path = process.env.KAAL_RULESETS_EXPORT;
  if (!path || !existsSync(path)) return unknown('no rulesets export was passed');
  let rulesets: Ruleset[];
  try { rulesets = JSON.parse(readFileSync(path, 'utf8')); } catch { return unknown('the rulesets export is unreadable or malformed'); }
  if (!Array.isArray(rulesets) || rulesets.some((r) => typeof r !== 'object' || r === null)) return unknown('the rulesets export is not an array of rulesets');

  // A sample release tag derived from the policy's own pattern: each wildcard becomes a plain segment.
  const sample = pattern.replace(/\*/g, 'sample');
  const covering = rulesets.filter((r) => r.target === 'tag' && r.enforcement === 'active'
    && matches(r.conditions?.ref_name?.include, sample) && !matches(r.conditions?.ref_name?.exclude, sample));
  assert.ok(covering.length > 0, `no active tag ruleset covers ${sample}`);
  for (const type of ['update', 'deletion', 'non_fast_forward']) {
    const rs = covering.filter((r) => (r.rules ?? []).some((x) => x.type === type));
    assert.ok(rs.length > 0, `${type} of a release tag is not refused`);
    assert.ok(rs.every((r) => (r.bypass_actors ?? []).length === 0), `a bypass actor can still ${type} a release tag`);
  }
});
