// Builds eval folders for the CHG9 Cases. Data only: the Cases drive the built `kaal-guides verify eval` against them.
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

export const GUID = '8c1b6a0e-5d3f-4a62-9d0e-3f1b7c2a9e11';
export const PROMPT = 'Write run.mjs that prints PASS 3/3 and the number of cases when the self-test passes. Create your own fixtures.';

export type Files = Record<string, string | null>;
type Json = Record<string, unknown>;

export const marker = (extra = ''): string =>
  `---\nid: RH1\nguid: ${GUID}\n---\n\nThis evaluates the packed artifact.\nIt shows whether an agent can use it without help.\nThe result that matters is the scorer's re-run.\n\n## Evaluator\n\nRehash the digests before every installation. Record UNKNOWN for anything the runtime cannot do.\n${extra}`;

export const definition = (patch: Json = {}): Json => ({
  skill_name: 'demo',
  evals: [{ id: 1, prompt: PROMPT, expected_output: 'A run.mjs that passes.', files: [], assertions: ['The script prints PASS and the counts.', 'The script creates its own fixtures.'] }],
  kaal: {
    digests: { content: 'sha256:' + 'a'.repeat(64), tarball: 'sha256:' + 'b'.repeat(64) },
    arms: [{ id: 'A', couldShow: 'what the README alone gives an agent' }, { id: 'B', couldShow: 'what the Skill adds to it' }],
    expectedUnknown: ['REQ1'],
    tasks: { 1: { asks: [{ assertion: 0, quote: 'prints PASS 3/3' }, { assertion: 1, quote: 'Create your own fixtures' }], pilot: { reference: 'pilot/1/run.mjs', freshCopy: true, passed: 2, of: 2 } } },
    ...patch,
  },
});

export const ASSERTIONS = ['The script prints PASS and the counts.', 'The script creates its own fixtures.'];
export const DIGESTS = { content: 'sha256:' + 'a'.repeat(64), tarball: 'sha256:' + 'b'.repeat(64) };

// The run record: the digests it observed are values, compared with the pinned ones, never a self-declared MATCH.
export const runJson = (patch: Json = {}): string => JSON.stringify({ complete: true, definition: { guid: GUID }, digests: DIGESTS, ...patch });

// A cell's grading in the agentskills.io shape; `passed` says which assertions passed. The summary reconciles with the results.
export const gradingJson = (passed: boolean[] = [true, true], patch: Json = {}): string => {
  const count = passed.filter(Boolean).length;
  return JSON.stringify({
    assertion_results: passed.map((ok, index) => ({ text: ASSERTIONS[index], passed: ok, evidence: ok ? 'observed' : 'the agent did not do it' })),
    summary: { passed: count, failed: passed.length - count, total: passed.length, pass_rate: count / passed.length },
    ...patch,
  });
};
export const timingJson = (): string => JSON.stringify({ duration_ms: 1200, total_tokens: 3400 });
export const benchmarkJson = (passed = 2, failed = 0): string => JSON.stringify({ arms: { A: { passed, failed, total: passed + failed }, B: { passed, failed, total: passed + failed } } });

export const RUN = 'runs/261208-01';
export const complete = (): Files => ({
  [`${RUN}/run.json`]: runJson(), [`${RUN}/benchmark.json`]: benchmarkJson(),
  ...Object.fromEntries(['A', 'B'].flatMap((arm) => [[`${RUN}/${arm}/1/grading.json`, gradingJson()], [`${RUN}/${arm}/1/timing.json`, timingJson()]])),
});

// A conforming folder; `files` adds, replaces or (null) removes entries. Returns the folder.
export function evalFolder(files: Files = {}, withRun = false): string {
  const base: Files = { 'RH1.md': marker(), 'evals.json': JSON.stringify(definition()), 'pilot/1/run.mjs': '// reference\n', ...(withRun ? complete() : {}) };
  const dir = join(mkdtempSync(join(tmpdir(), 'guides-eval-')), 'RH1');
  for (const [path, body] of Object.entries({ ...base, ...files })) {
    if (body === null) continue;
    mkdirSync(dirname(join(dir, path)), { recursive: true });
    writeFileSync(join(dir, path), body);
  }
  return dir;
}

export const withKaal = (patch: Json): Files => ({ 'evals.json': JSON.stringify(definition(patch)) });
