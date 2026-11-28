// Case release/T1801 tests: release/C202. With the real records of check 4, the real entries at every station: advisory reports, on blocks, satisfied passes, and an adopted entry with no flag file never exits 0.
import assert from 'node:assert/strict';
import { writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/engineering/')[0];
const SRC = join(repo, 'engineering/release-management/05-src');
const load = (rel) => import(pathToFileURL(join(SRC, rel)).href);
export const id = 'release/T1801';
export const tests = ['release/C202'];
export const title = 'with the declared records, check 4 reports under advisory, blocks under on at every station, passes satisfied facts, and fails closed without a flag file';
export async function run() {
  const { fromEnv } = await load('lib/entry-flag.mjs');
  const { ENTRIES, exitOfRun, flags, JUDGED, TARGET } = await import(pathToFileURL(join(repo, 'engineering/release-management/00-changes/C201-entries-adopt-the-flag-once/fixture.mjs')).href);
  const recordPath = { 'release/CTL40': 'engineering/release-management/04-controls/CTL40-verify-promotion-origin/CTL40.md', 'release/CTL41': 'engineering/release-management/04-controls/CTL41-verify-promotion-head-evidence/CTL41.md' };
  const dir = mkdtempSync(join(tmpdir(), 'c202-'));
  for (const [module, ID, how, bad, good] of ENTRIES.filter((e) => recordPath[e[1]])) {
    for (const station of JUDGED) {
      const at = (value, withFile = true) => {
        const env = { KAAL_DEFAULT: 'main', GITHUB_RUN_ID: '7', KAAL_CONTROL_RECORD: join(repo, recordPath[ID]), KAAL_FLAGS: join(dir, `${ID.split('/')[1]}-${station}-${String(value)}${withFile ? "" : "-absent"}.json`) };
        if (withFile) writeFileSync(env.KAAL_FLAGS, flags([ID], JUDGED, value));
        return fromEnv({ id: ID, env, baseRef: TARGET[station] });
      };
      let r = await exitOfRun({ module, id: ID, how, facts: bad, entry: at('advisory') });
      assert.equal(r.exit, 0, `${ID}@${station}: advisory does not block`); assert.equal(r.answer.verdict, 'REPORT', `${ID}@${station}: it reports`);
      r = await exitOfRun({ module, id: ID, how, facts: bad, entry: at('on') });
      assert.equal(r.exit, 1, `${ID}@${station}: on blocks the violation`);
      r = await exitOfRun({ module, id: ID, how, facts: good, entry: at('on') });
      assert.equal(r.exit, 0, `${ID}@${station}: on passes satisfied facts`);
      const nofile = at('on', false);
      assert.equal(nofile.stop, true, `${ID}@${station}: no flag file runs nothing`); assert.equal(nofile.exit, 1, `${ID}@${station}: an adopted entry with no flag file is exit 1`);
    }
  }
}
