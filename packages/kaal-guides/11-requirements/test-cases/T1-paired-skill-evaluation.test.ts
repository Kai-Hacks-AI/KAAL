/*---
id: T1
guid: c94f1841-7d3c-4373-9609-0b0c6a8d4b88
verifies: [5db54c24-2fb1-46f7-942f-554e47407e49]
---*/
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { pathToFileURL } from 'node:url';
import { builtSkill } from './fixtures/built.ts';

const skill = pathToFileURL(builtSkill() + '/');
const rehearsal = new URL(
  '../../20-learning/rehearsal/261204-01-add-ci-summary-description/',
  import.meta.url,
);

// The eval records are data files; their shape is what the Case asserts.
type Item = { text: string; passed: boolean; evidence?: string };

function read(directory: URL, path: string): string {
  return readFileSync(new URL(path, directory), 'utf8');
}

function json(directory: URL, path: string): any {
  return JSON.parse(read(directory, path));
}

function assertions(fixture: string, output: string): boolean[] {
  const frontmatter = output.match(/^---\n([\s\S]*?)\n---\n/);
  const descriptions = frontmatter?.[1].match(/^description: .+$/gm) ?? [];
  const description = descriptions[0] ?? '';
  return [
    descriptions.length === 1 && description.slice('description:'.length).trim().length > 0,
    Boolean(description) && output.replace(description + '\n', '') === fixture,
    /\bci run logs?\b/i.test(description) && /\bsummari[sz](?:e|es|ing) (?:each )?failed jobs?\b/i.test(description),
  ];
}

test('T1 verifies REQ1: the supplier retains both arms of a paired Skill evaluation', async () => {
  const definition = json(rehearsal, 'definition.json');
  const source = json(skill, 'evals/evals.json');
  assert.deepEqual(definition, source.evals.find((item: { id: number }) => item.id === definition.id));
  const fixture = read(skill, definition.files[0]);
  const candidate = new URL('evaluated.SKILL.md', rehearsal).href;
  const caseName = `eval-${definition.name}`;
  const sessions = new Set();
  const results: Record<string, { run: any; passRate: number }> = {};

  for (const arm of ['with_skill', 'without_skill']) {
    const directory = new URL(`${caseName}/${arm}/`, rehearsal);
    const run = json(directory, 'run.json');
    assert.equal(run.arm, arm);
    assert.ok(run.agent.name && run.agent.session);
    assert.ok(run.model.identity && run.model.settings);
    assert.ok(run.runtime.harness && run.runtime.interaction && run.runtime.tools);
    sessions.add(run.agent.session);

    assert.equal(run.skill.supplied, arm === 'with_skill');
    assert.equal(new URL(run.skill.input, directory).href, candidate);
    const input = readFileSync(new URL(run.skill.input, directory));
    const digest = Buffer.from(await crypto.subtle.digest('SHA-512', input)).toString('hex');
    assert.equal(run.skill.digest, `sha512:${digest}`);

    const output = read(directory, run.output);
    const grading = json(directory, run.grading);
    const observed = assertions(fixture, output);
    assert.deepEqual(grading.assertion_results.map((item: Item) => item.text), definition.assertions);
    assert.deepEqual(grading.assertion_results.map((item: Item) => item.passed), observed);
    assert.ok(grading.assertion_results.every((item: Item) => item.evidence));
    const passed = observed.filter(Boolean).length;
    const passRate = passed / observed.length;
    assert.deepEqual(grading.summary, {
      passed,
      failed: observed.length - passed,
      total: observed.length,
      pass_rate: passRate,
    });
    results[arm] = { run, passRate };
  }

  assert.equal(sessions.size, 2);
  assert.equal(results.with_skill.run.agent.name, results.without_skill.run.agent.name);
  assert.deepEqual(results.with_skill.run.model, results.without_skill.run.model);
  assert.deepEqual(results.with_skill.run.runtime, results.without_skill.run.runtime);
  const benchmark = json(rehearsal, 'benchmark.json');
  assert.equal(benchmark.skill_name, source.skill_name);
  assert.equal(benchmark.eval_case, caseName);

  for (const [arm, { passRate }] of Object.entries(results)) {
    assert.deepEqual(benchmark.run_summary[arm], {
      runs: 1,
      passed: Number(passRate === 1),
      pass_rate: { mean: passRate },
    });
  }
  const delta = results.with_skill.passRate - results.without_skill.passRate;
  assert.equal(benchmark.run_summary.delta.pass_rate, delta);
  assert.equal(delta, 0);
  assert.match(benchmark.conclusion, /no observed difference/i);
  assert.ok(benchmark.limits);
});
