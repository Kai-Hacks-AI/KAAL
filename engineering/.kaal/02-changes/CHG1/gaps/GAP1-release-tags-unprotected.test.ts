/*---
id: TC1
guid: 6f2aac57-fd4b-4520-9ec5-35e8e6c36b5e
verifies: [2a03f25d-ff0b-4acd-a70e-011fe7db0e34]
---*/
// Change Case of CHG1. It reads facts and changes nothing. PACKAGES reads its outcome through the Observer's report.
// Input: KAAL_RULESETS_EXPORT, a JSON array of ruleset details (GET /repos/{owner}/{repo}/rulesets/{id}), and the authorized Publisher
// identity in the policy (`github.publisher`: { actorType, actorId }), which HOSTS supplies (BLK1). No input, or no identity yet, is UNKNOWN, never RED.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

type Actor = { actor_id?: unknown; actor_type?: unknown; bypass_mode?: unknown };
type Ruleset = { name?: string; target?: string; enforcement?: string; conditions?: { ref_name?: { include?: string[]; exclude?: string[] } }; bypass_actors?: Actor[]; rules?: { type: string }[] };

const toRegExp = (glob: string) => new RegExp('^' + glob.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '[^/]*') + '$');
const matches = (patterns: string[] | undefined, ref: string) => (patterns ?? []).some((p) => toRegExp(p).test(ref));

test('GAP1: a release tag is created only by the one authorized actor and cannot be moved or deleted', (t) => {
  const unknown = (why: string) => t.skip(`UNKNOWN: ${why}`);
  const policyPath = new URL('../../../config/publishing.json', import.meta.url);
  let pattern: unknown;
  let publisher: { actorType?: unknown; actorId?: unknown } | undefined;
  try { const github = JSON.parse(readFileSync(policyPath, 'utf8'))?.github; pattern = github?.releaseTagPattern; publisher = github?.publisher; } catch { return unknown('the publishing policy is unreadable'); }
  if (typeof pattern !== 'string' || !pattern.startsWith('refs/tags/')) return unknown('the policy states no release tag pattern');
  if (typeof publisher?.actorType !== 'string' || typeof publisher?.actorId !== 'number') return unknown('the policy names no authorized Publisher identity yet');
  const path = process.env.KAAL_RULESETS_EXPORT;
  if (!path || !existsSync(path)) return unknown('no rulesets export was passed');
  let rulesets: Ruleset[];
  try { rulesets = JSON.parse(readFileSync(path, 'utf8')); } catch { return unknown('the rulesets export is unreadable or malformed'); }
  if (!Array.isArray(rulesets) || rulesets.some((r) => typeof r !== 'object' || r === null)) return unknown('the rulesets export is not an array of rulesets');

  // A sample release tag derived from the policy's own pattern: each wildcard becomes a plain segment.
  const sample = pattern.replace(/\*/g, 'sample');
  const covering = rulesets.filter((r) => r.target === 'tag' && r.enforcement === 'active'
    && matches(r.conditions?.ref_name?.include, sample) && !matches(r.conditions?.ref_name?.exclude, sample));
  const carrying = (type: string) => covering.filter((r) => (r.rules ?? []).some((x) => x.type === type));

  assert.ok(covering.length > 0, `no active tag ruleset covers ${sample}`);
  const creation = carrying('creation');
  assert.ok(creation.some((r) => {
    const actors = r.bypass_actors ?? [];
    return actors.length === 1 && actors[0].actor_type === publisher!.actorType && actors[0].actor_id === publisher!.actorId && actors[0].bypass_mode === 'always';
  }), `creation of a release tag is not restricted to the authorized Publisher (${publisher.actorType} ${publisher.actorId}, always)`);
  assert.ok(creation.every((r) => (r.bypass_actors ?? []).every((a) => a.actor_type === publisher!.actorType && a.actor_id === publisher!.actorId)), 'an actor other than the authorized Publisher can create a release tag');
  for (const type of ['update', 'deletion', 'non_fast_forward']) {
    const rs = carrying(type);
    assert.ok(rs.length > 0, `${type} of a release tag is not refused`);
    assert.ok(rs.every((r) => (r.bypass_actors ?? []).length === 0), `a bypass actor can still ${type} a release tag`);
  }
});
