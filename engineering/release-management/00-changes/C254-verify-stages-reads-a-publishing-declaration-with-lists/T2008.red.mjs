// Case release/T2008 tests: release/C254. The judge reads a Publishing declaration with bypass actors. Executable draft: RED until the DO.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GOOD, judge } from '../C35-stages/helper.mjs';
export const id = 'release/T2008';
export const tests = ['release/C254'];
export const title = 'verify Stages judges the declared Publishing bypass actors exactly, and an undeclared list stays empty';
const actor = { actor_id: 4242, actor_type: 'Integration', bypass_mode: 'always' };
export async function run() {
  const { judge: j } = await judge();
  const declared = GOOD();
  declared.stages.stages.find((s) => s.name === 'Publishing').bypass = [actor];
  declared.rulesets.Publishing = { ...declared.rulesets.Publishing, bypass_actors: [actor] };
  assert.equal(j(declared).kind, 'pass', JSON.stringify(j(declared).findings));
  for (const bypass_actors of [[], [{ ...actor, actor_id: 1 }]]) {
    const bad = GOOD();
    bad.stages.stages.find((s) => s.name === 'Publishing').bypass = [actor];
    bad.rulesets.Publishing = { ...bad.rulesets.Publishing, bypass_actors };
    const out = j(bad);
    assert.equal(out.kind, 'fail');
    assert.ok(out.findings.some((f) => /Publishing: the bypass list is not the declared one/.test(f.message)), 'a wrong bypass list is not reported');
  }
  const none = GOOD();
  none.rulesets.Publishing = { ...none.rulesets.Publishing, bypass_actors: [actor] };
  assert.equal(j(none).kind, 'fail', 'an undeclared bypass actor must fail');
  const src = readFileSync(new URL('../../05-src/stages/judge.mjs', import.meta.url), 'utf8');
  for (const read of ['publishing.targets ?? [publishing.target]', 'publishing.rules ?? [publishing.rule]', 'publishing.bypass ?? []']) assert.ok(src.includes(read), `the judge lacks ${read}`);
}
