// Builds eval folders for the CHG9 Cases. Data only: the Cases drive the built `kaal-guides verify eval` against them.
import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

// The intent every default task cites (the package's own 10-intent, written beside the eval folder when the definition cites it).
export const INTENT = '3f0c1d2e-4b5a-4c6d-8e7f-9a0b1c2d3e4f';
export const GUID = '8c1b6a0e-5d3f-4a62-9d0e-3f1b7c2a9e11';
export const PROMPT = 'Write run.mjs that prints PASS 3/3 and the number of cases when the self-test passes. Create your own fixtures.';

export type Files = Record<string, string | null>;
type Json = Record<string, unknown>;

export const marker = (extra = ''): string =>
  `---\nid: RH1\nguid: ${GUID}\n---\n\nThis evaluates the packed artifact.\nIt shows whether an agent can use it without help.\nThe result that matters is the scorer's re-run.\n\n## Evaluator\n\nRehash the digests before every installation. Record UNKNOWN for anything the runtime cannot do.\n${extra}`;

// BASS: every eval climbs Bare, Agents, Skill, Script, each saying what it gives and what the step could show.
export const ARMS = ['bare', 'agents', 'skill', 'script'].map((id) => ({ id, couldShow: `what ${id} adds`, gives: `what the agent receives at ${id}` }));
const raw = (patch: Json = {}): Json => ({
  skill_name: 'demo',
  evals: [{ id: 1, prompt: PROMPT, expected_output: 'A run.mjs that passes.', files: [], assertions: ['The script prints PASS and the counts.', 'The script creates its own fixtures.'] }],
  kaal: {
    digests: { content: 'sha256:' + 'a'.repeat(64), tarball: 'sha256:' + 'b'.repeat(64) },
    arms: ARMS,
    binaries: ['kaal-demo'],
    expectedUnknown: ['REQ1'],
    tasks: { 1: { asks: [{ assertion: 0, quote: 'prints PASS 3/3' }, { assertion: 1, quote: 'Create your own fixtures' }], pilot: { reference: 'pilot/1/run.mjs', freshCopy: true, passed: 2, of: 2 } } },
    ...patch,
  },
});
// A definition built with a patch is a task list of its own: a task that cites no sources at all (no `intent` and no `requirements` key) cites
// the default intent, so the Cases of the other rules judge what they judge. A task that sets `intent` (even to undefined) or `requirements` is left as written;
// a bare `definition()` is the raw base the Cases build their tasks from.
export const definition = (patch?: Json): Json => {
  const built = raw(patch ?? {});
  if (patch === undefined) return built;
  const tasks = ((built.kaal as any).tasks ?? {}) as Record<string, Json>;
  for (const task of Object.values(tasks)) if (typeof task === 'object' && task !== null && !('intent' in task) && !('requirements' in task)) task.intent = [INTENT];
  return built;
};
const stamped = (): string => JSON.stringify(definition({}));

export const ASSERTIONS = ['The script prints PASS and the counts.', 'The script creates its own fixtures.'];
export const DIGESTS = { content: 'sha256:' + 'a'.repeat(64), tarball: 'sha256:' + 'b'.repeat(64) };

// The run record: the digests it observed are values, compared with the pinned ones, never a self-declared MATCH. It also records the digest of the definition it was made under.
export const sri = (text: string): string => 'sha512-' + createHash('sha512').update(text).digest('base64');
export const runJson = (patch: Json = {}): string => JSON.stringify({ complete: true, definition: { guid: GUID, digest: sri(stamped()) }, digests: DIGESTS, ...patch });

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
export const benchmarkJson = (passed = 2, failed = 0): string => JSON.stringify({ arms: Object.fromEntries(ARMS.map((arm) => [arm.id, { passed, failed, total: passed + failed }])) });

export const RUN = 'runs/261208-01';
export const complete = (): Files => ({
  [`${RUN}/run.json`]: runJson(), [`${RUN}/benchmark.json`]: benchmarkJson(), [`${RUN}/evals.json`]: stamped(),
  ...Object.fromEntries(ARMS.map((arm) => arm.id).flatMap((arm) => [[`${RUN}/${arm}/1/grading.json`, gradingJson()], [`${RUN}/${arm}/1/timing.json`, timingJson()]])),
});

// A conforming folder; `files` adds, replaces or (null) removes entries. Returns the folder.
// A run's snapshot of the definition and the digest its run.json records follow the evals.json of the folder, unless a Case sets them itself.
export function evalFolder(files: Files = {}, withRun = false): string {
  const merged: Files = { 'RH1.md': marker(), 'evals.json': stamped(), 'pilot/1/run.mjs': '// reference\n', ...(withRun ? complete() : {}), ...files };
  for (const name of Object.keys(merged)) {
    const run = /^(runs\/[^/]+)\/run\.json$/.exec(name);
    if (!run || merged[name] === null) continue;
    const own = merged[`${run[1]}/evals.json`];
    if (own !== undefined && own !== stamped()) continue;
    let record: any;
    try { record = JSON.parse(merged[name] as string); } catch { continue; }
    if (record?.definition?.digest !== sri(stamped())) continue;
    merged[`${run[1]}/evals.json`] = merged['evals.json'];
    record.definition.digest = sri(merged['evals.json'] as string);
    merged[name] = JSON.stringify(record);
  }
  const dir = join(mkdtempSync(join(tmpdir(), 'guides-eval-')), 'RH1');
  // The package's intent sits above the eval folder; it is written only for a definition that cites the default intent.
  if (typeof merged['evals.json'] === 'string' && merged['evals.json'].includes(INTENT)) {
    mkdirSync(join(dirname(dir), '10-intent'), { recursive: true });
    writeFileSync(join(dirname(dir), '10-intent', 'intent.md'), `---\nid: INT1\nguid: ${INTENT}\n---\n\nThe package exists so that an agent can use it.\n`);
  }
  for (const [path, body] of Object.entries(merged)) {
    if (body === null) continue;
    mkdirSync(dirname(join(dir, path)), { recursive: true });
    writeFileSync(join(dir, path), body);
  }
  return dir;
}

export const withKaal = (patch: Json): Files => ({ 'evals.json': JSON.stringify(definition(patch)) });
