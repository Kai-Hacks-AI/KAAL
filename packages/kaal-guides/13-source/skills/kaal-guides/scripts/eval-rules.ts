// The rules of the GUIDES eval standard (REQ10): one folder, `evals.json` plus a marker, tasks piloted, runs checked.
// They judge structure and the consistency of the evidence, never the evaluator's scoring or the product's verdict.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

export type Diagnostic = { code: string; message: string };
export type EvalJudgement = { id?: string; guid?: string; fail: Diagnostic[]; unknown: Diagnostic[] };

const RESULT_FILES = new Set(['run.json', 'benchmark.json', 'grading.json', 'timing.json']);
const BINARY_EXTENSIONS = /\.(tgz|tar|gz|zip|png|jpe?g|gif|exe|bin|node|wasm|so|dll)$/i;
const isObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value);
const nonEmpty = (value: unknown): boolean => typeof value === 'string' && value.trim() !== '';

function files(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? files(join(directory, entry.name)) : [join(directory, entry.name)]);
}

function readJson(path: string): unknown {
  try { return JSON.parse(readFileSync(path, 'utf8')); } catch { return undefined; }
}

function judgeMarker(directory: string, fail: Diagnostic[], out: EvalJudgement): void {
  const markers = readdirSync(directory).filter((name) => name.endsWith('.md') && statSync(join(directory, name)).isFile());
  if (markers.length !== 1) return void fail.push({ code: 'EVAL_FILES', message: `the folder needs exactly one marker (<id>.md), found ${markers.length}` });
  const text = readFileSync(join(directory, markers[0]), 'utf8');
  const match = text.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  const front = new Map<string, string>();
  for (const line of (match?.[1] ?? '').split('\n')) {
    const [key, ...value] = line.split(':');
    if (key && value.length) front.set(key.trim(), value.join(':').trim());
  }
  if (!match || !front.get('id') || !front.get('guid')) {
    return void fail.push({ code: 'MARKER_INVALID', message: `${markers[0]} needs id and guid in its frontmatter` });
  }
  out.id = front.get('id');
  out.guid = front.get('guid');
  const body = match[2];
  const chapters = [...body.matchAll(/^## (.*)$/gm)].map((m) => m[1].trim());
  const opening = body.split(/^## /m)[0].trim();
  const evaluator = body.split(/^## Evaluator\s*$/m)[1]?.trim() ?? '';
  if (!opening) fail.push({ code: 'MARKER_SHAPE', message: 'the marker opens with a few plain lines for people' });
  if (chapters.length !== 1 || chapters[0] !== 'Evaluator' || !evaluator) {
    fail.push({ code: 'MARKER_SHAPE', message: 'the marker holds exactly one chapter, Evaluator, with content' });
  }
}

function judgeDefinition(directory: string, fail: Diagnostic[], unknownDigests: { keys: string[] }): void {
  const definition = readJson(join(directory, 'evals.json'));
  if (!isObject(definition) || !Array.isArray(definition.evals) || definition.evals.length === 0) {
    return void fail.push({ code: 'EVAL_FILES', message: 'evals.json is missing or has no evals' });
  }
  const kaal = isObject(definition.kaal) ? definition.kaal : {};
  const digests = isObject(kaal.digests) ? kaal.digests : {};
  unknownDigests.keys = Object.keys(digests);
  if (unknownDigests.keys.length === 0) fail.push({ code: 'SETUP_MISSING', message: 'kaal.digests pins no digest' });
  if (!Array.isArray(kaal.arms) || kaal.arms.length === 0) fail.push({ code: 'SETUP_MISSING', message: 'kaal.arms is missing' });
  else if (kaal.arms.length > 1 && kaal.arms.some((arm) => !isObject(arm) || !nonEmpty(arm.couldShow))) {
    fail.push({ code: 'ARMS_UNEXPLAINED', message: 'with several arms each says what the pair could show (couldShow), or one arm stays' });
  }
  if (!Array.isArray(kaal.expectedUnknown)) fail.push({ code: 'SETUP_MISSING', message: 'kaal.expectedUnknown is missing' });
  if ('model' in kaal || (Array.isArray(kaal.arms) && kaal.arms.some((arm) => isObject(arm) && 'model' in arm))) {
    fail.push({ code: 'NOT_AGNOSTIC', message: 'the definition names no model' });
  }
  const tasks = isObject(kaal.tasks) ? kaal.tasks : {};
  for (const item of definition.evals as unknown[]) {
    if (!isObject(item)) continue;
    const id = String(item.id);
    const prompt = typeof item.prompt === 'string' ? item.prompt : '';
    const assertions = Array.isArray(item.assertions) ? item.assertions : [];
    const task = isObject(tasks[id]) ? tasks[id] : {};
    const asks = Array.isArray(task.asks) ? task.asks.filter(isObject) : [];
    assertions.forEach((_, index) => {
      const asked = asks.some((ask) => ask.assertion === index && nonEmpty(ask.quote) && prompt.includes(ask.quote as string));
      if (!asked) fail.push({ code: 'ASSERTION_UNASKED', message: `eval ${id}: assertion ${index} quotes no text of the prompt that asks for it` });
    });
    const pilot = isObject(task.pilot) ? task.pilot : undefined;
    if (!pilot || !nonEmpty(pilot.reference) || !existsSync(join(directory, pilot.reference as string))) {
      fail.push({ code: 'PILOT_MISSING', message: `eval ${id}: no pilot with a reference solution` });
    } else if (pilot.freshCopy !== true || pilot.passed !== assertions.length || pilot.of !== assertions.length) {
      fail.push({ code: 'PILOT_INCOMPLETE', message: `eval ${id}: the pilot passes every assertion (${assertions.length}) in a fresh copy` });
    }
  }
}

function judgeRuns(directory: string, guid: string | undefined, digestKeys: string[], fail: Diagnostic[], unknown: Diagnostic[]): void {
  const runsDirectory = join(directory, 'runs');
  const runs = existsSync(runsDirectory) ? readdirSync(runsDirectory).filter((name) => statSync(join(runsDirectory, name)).isDirectory()) : [];
  if (runs.length === 0) return void unknown.push({ code: 'RUN_MISSING', message: 'no run is recorded under runs/' });
  for (const name of runs) {
    const base = join(runsDirectory, name);
    for (const file of files(base)) {
      const leaf = file.slice(file.lastIndexOf('/') + 1);
      if (leaf.endsWith('.json') && !RESULT_FILES.has(leaf)) {
        fail.push({ code: 'RUN_FILE_NAME', message: `${relative(directory, file)}: results are named run.json, benchmark.json, grading.json, timing.json` });
      }
    }
    const run = readJson(join(base, 'run.json'));
    if (!isObject(run)) { unknown.push({ code: 'RUN_MISSING', message: `runs/${name} has no readable run.json` }); continue; }
    if (!isObject(run.definition) || run.definition.guid !== guid) fail.push({ code: 'RUN_DEFINITION', message: `runs/${name} does not point at the marker's guid` });
    const digests = isObject(run.digests) ? run.digests : {};
    if (digestKeys.some((key) => digests[key] !== 'MATCH') || Object.values(digests).some((value) => value !== 'MATCH')) {
      fail.push({ code: 'RUN_DIGEST', message: `runs/${name}: every pinned digest matches` });
    }
    if (run.complete !== true) unknown.push({ code: 'RUN_INCOMPLETE', message: `runs/${name} is not complete` });
  }
}

export function judgeEval(directory: string): EvalJudgement {
  const out: EvalJudgement = { fail: [], unknown: [] };
  const top = readdirSync(directory, { withFileTypes: true });
  for (const entry of top) {
    if (entry.isFile() && entry.name.endsWith('.json') && entry.name !== 'evals.json') {
      out.fail.push({ code: 'EVAL_FILES', message: `${entry.name}: the definition is evals.json and a marker, nothing else` });
    }
  }
  if (!existsSync(join(directory, 'evals.json'))) out.fail.push({ code: 'EVAL_FILES', message: 'evals.json is missing' });
  judgeMarker(directory, out.fail, out);
  const digests = { keys: [] as string[] };
  if (existsSync(join(directory, 'evals.json'))) judgeDefinition(directory, out.fail, digests);
  for (const file of files(directory)) {
    if (BINARY_EXTENSIONS.test(file) || readFileSync(file).subarray(0, 8000).includes(0)) {
      out.fail.push({ code: 'BINARY_IN_DEFINITION', message: `${relative(directory, file)}: no binary goes in git` });
    }
  }
  judgeRuns(directory, out.guid, digests.keys, out.fail, out.unknown);
  return out;
}
