/*---
id: TC8
guid: e23d07a0-94f4-4c91-87ab-a164231e3a0f
verifies: [43e4d4db-2a96-48f7-9fd7-7aac4584143a]
---*/
// Change Case of CHG1, immutability only: no actor can update, delete or force-move a release tag. It does not read the authorized Publisher
// and does not judge who may create a tag (TC1). It reads facts and changes nothing. PACKAGES reads its outcome through the Observer's report.
// Input: KAAL_RULESETS_EXPORT, a JSON array of ruleset details (GET /repos/{owner}/{repo}/rulesets/{id}). No input is UNKNOWN, never RED.
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

type Ruleset = { target?: string; enforcement?: string; conditions?: { ref_name?: { include?: string[]; exclude?: string[] } }; bypass_actors?: unknown[]; rules?: { type: string }[] };

const toRegExp = (glob: string) => new RegExp('^' + glob.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*\*/g, '\u0000').replace(/\*/g, '[^/]*').replace(/\u0000/g, '.*') + '$');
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

  // The namespace, not one sample: tags derived from the policy's own pattern (each wildcard filled several ways) and the exact release tag of
  // every package in this repository, `<name>@<version>` of its package.json, as `refs/tags/<name>@<version>` (for example the BOOTS rc.0 tag).
  const fill = (v: string) => pattern.replace(/\*/g, v);
  const tags = new Set<string>([fill('sample'), fill('a-b.c_d'), fill('0.0.1-rc.0')]);
  const packages = new URL('../../../../../packages/', import.meta.url);
  if (existsSync(packages)) {
    for (const dir of readdirSync(packages, { withFileTypes: true }).filter((e) => e.isDirectory())) {
      try {
        const pkg = JSON.parse(readFileSync(new URL(`${dir.name}/package.json`, packages), 'utf8'));
        if (typeof pkg.name !== 'string' || typeof pkg.version !== 'string') continue;
        const tag = `refs/tags/${pkg.name}@${pkg.version}`;
        if (matches([pattern], tag)) tags.add(tag);
      } catch { /* a folder without a readable package.json has no release tag */ }
    }
  }
  // The pattern itself, not only its samples: a ruleset covers the whole release namespace when one of its includes is `~ALL`, the pattern itself or a glob
  // that subsumes it (the pattern read as literal text, each `*` of it absorbed by a `*` of the include), and it has no exclusion at all and no bypass actor.
  const subsumes = (inc: string) => inc === '~ALL' || inc === pattern || toRegExp(inc).test(pattern as string);
  for (const type of ['update', 'deletion', 'non_fast_forward']) {
    const whole = rulesets.filter((r) => r.target === 'tag' && r.enforcement === 'active' && (r.rules ?? []).some((x) => x.type === type)
      && (r.conditions?.ref_name?.include ?? []).some(subsumes) && (r.conditions?.ref_name?.exclude ?? []).length === 0 && (r.bypass_actors ?? []).length === 0);
    assert.ok(whole.length > 0, `no active ruleset refuses ${type} of the whole pattern ${pattern} without exclusion or bypass`);
  }
  for (const tag of tags) {
    const covering = rulesets.filter((r) => r.target === 'tag' && r.enforcement === 'active'
      && matches(r.conditions?.ref_name?.include, tag) && !matches(r.conditions?.ref_name?.exclude, tag));
    assert.ok(covering.length > 0, `no active tag ruleset covers ${tag}`);
    for (const type of ['update', 'deletion', 'non_fast_forward']) {
      const rs = covering.filter((r) => (r.rules ?? []).some((x) => x.type === type));
      assert.ok(rs.length > 0, `${type} of ${tag} is not refused`);
      assert.ok(rs.every((r) => (r.bypass_actors ?? []).length === 0), `a bypass actor can still ${type} ${tag}`);
    }
  }
});
