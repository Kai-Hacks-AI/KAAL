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
    digests: { content: 'sha256:aaa', tarball: 'sha256:bbb' },
    arms: [{ id: 'A', couldShow: 'what the README alone gives an agent' }, { id: 'B', couldShow: 'what the Skill adds to it' }],
    expectedUnknown: ['REQ1'],
    tasks: { 1: { asks: [{ assertion: 0, quote: 'prints PASS 3/3' }, { assertion: 1, quote: 'Create your own fixtures' }], pilot: { reference: 'pilot/1/run.mjs', freshCopy: true, passed: 2, of: 2 } } },
    ...patch,
  },
});

export const runJson = (patch: Json = {}): string => JSON.stringify({ complete: true, definition: { guid: GUID }, digests: { content: 'MATCH', tarball: 'MATCH' }, ...patch });

// A conforming folder; `files` adds, replaces or (null) removes entries. Returns the folder.
export function evalFolder(files: Files = {}, withRun = false): string {
  const base: Files = { 'RH1.md': marker(), 'evals.json': JSON.stringify(definition()), 'pilot/1/run.mjs': '// reference\n' };
  if (withRun) Object.assign(base, { 'runs/261208-01/run.json': runJson(), 'runs/261208-01/benchmark.json': '{}', 'runs/261208-01/A/1/grading.json': '{}', 'runs/261208-01/A/1/timing.json': '{}' });
  const dir = join(mkdtempSync(join(tmpdir(), 'guides-eval-')), 'RH1');
  for (const [path, body] of Object.entries({ ...base, ...files })) {
    if (body === null) continue;
    mkdirSync(dirname(join(dir, path)), { recursive: true });
    writeFileSync(join(dir, path), body);
  }
  return dir;
}

export const withKaal = (patch: Json): Files => ({ 'evals.json': JSON.stringify(definition(patch)) });
