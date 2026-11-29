// Case release/T1842 tests: release/C209. Canonical form of a ruleset. Executable draft: RED until the DO.
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
const load = (f) => import(pathToFileURL(join(repo, 'engineering/release-management/05-src/ruleset-drift', f)).href);
export const id = 'release/T1842';
export const tests = ['release/C209'];
export const title = 'the canonical form ignores live-only keys and order; an extra live rule is a difference';
export async function run() {
  const { canonicalRuleset } = await load('canonical.mjs');
  const declared = { name: '30 - promoting', target: 'branch', enforcement: 'active', conditions: { ref_name: { include: ['~DEFAULT_BRANCH'], exclude: [] } }, bypass_actors: [], rules: [{ type: 'required_status_checks', parameters: { strict_required_status_checks_policy: false, required_status_checks: [{ context: 'verify Triggers' }, { context: 'analyze Vulnerabilities (Promoting)' }] } }] };
  const live = { id: 1, node_id: 'x', _links: {}, created_at: 'a', updated_at: 'b', source: 's', source_type: 'Repository', current_user_can_bypass: 'never', ...declared, rules: [{ type: 'required_status_checks', parameters: { required_status_checks: [{ context: 'analyze Vulnerabilities (Promoting)' }, { context: 'verify Triggers' }], strict_required_status_checks_policy: false } }] };
  assert.deepEqual(canonicalRuleset(live), canonicalRuleset(declared), 'live-only keys or order make a difference');
  const extra = { ...live, rules: [...live.rules, { type: 'deletion' }] };
  assert.notDeepEqual(canonicalRuleset(extra), canonicalRuleset(declared), 'a live rule the declaration lacks is not a difference');
}
