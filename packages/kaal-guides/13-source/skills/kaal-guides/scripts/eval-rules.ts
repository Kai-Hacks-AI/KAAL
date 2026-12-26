// The rules of the GUIDES eval standard (REQ10): one folder, `evals.json` plus a marker, tasks piloted, runs checked.
// They judge structure and the consistency of the evidence, never the evaluator's scoring or the product's verdict.
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';

export type Diagnostic = { code: string; message: string };
export type EvalJudgement = { id?: string; guid?: string; fail: Diagnostic[]; unknown: Diagnostic[]; notes: Diagnostic[] };

const RESULT_FILES = new Set(['run.json', 'benchmark.json', 'grading.json', 'timing.json', 'evals.json']);
// BASS: every eval climbs the same four arms, in this order (REQ10).
const BASS = ['bare', 'agents', 'skill', 'script'];
const sri = (bytes: Buffer): string => 'sha512-' + createHash('sha512').update(bytes).digest('base64');
const BINARY_EXTENSIONS = /\.(tgz|tar|gz|zip|png|jpe?g|gif|exe|bin|node|wasm|so|dll)$/i;
const isObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value);
const nonEmpty = (value: unknown): boolean => typeof value === 'string' && value.trim() !== '';

// A digest is an algorithm and an encoded value of that algorithm's exact length: hex (`sha256:<64 hex>`) or SRI base64
// (`sha512-<86 base64>==`). A word such as MATCH is not a digest, however many fields agree on it.
const HEX = { sha256: 64, sha384: 96, sha512: 128 } as const;
const BYTES = { sha256: 32, sha384: 48, sha512: 64 } as const;
export function isDigest(value: unknown): boolean {
  if (typeof value !== 'string') return false;
  const hex = /^(sha256|sha384|sha512):([0-9a-f]+)$/.exec(value);
  if (hex) return hex[2].length === HEX[hex[1] as keyof typeof HEX];
  const sri = /^(sha256|sha384|sha512)-([A-Za-z0-9+/]+={0,2})$/.exec(value);
  if (sri === null) return false;
  // The decoded value has the algorithm's exact byte length, and the text is its canonical padded encoding
  // (a right length of characters can still decode to the wrong number of bytes, or carry stray trailing bits).
  const bytes = Buffer.from(sri[2], 'base64');
  return bytes.length === BYTES[sri[1] as keyof typeof BYTES] && bytes.toString('base64') === sri[2];
}

// Every file under a folder. `skip` names entries of the top folder that are not listed at all (not read, so not enumerated).
function files(directory: string, skip: string[] = []): string[] {
  return readdirSync(directory, { withFileTypes: true }).filter((entry) => !skip.includes(entry.name)).flatMap((entry) =>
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

// Every task and every arm has a non-empty id of its own: a repeated id would be read as one cell and counted twice.
function judgeIds(kind: string, ids: unknown[], fail: Diagnostic[]): void {
  const seen = new Set<string>();
  ids.forEach((id, index) => {
    const text = typeof id === 'string' || typeof id === 'number' ? String(id).trim() : '';
    if (text === '') return void fail.push({ code: 'ID_INVALID', message: `${kind} ${index} has no id` });
    if (seen.has(text)) fail.push({ code: 'ID_DUPLICATE', message: `${kind} id ${text} is used more than once` });
    seen.add(text);
  });
}

type Facts = { digests: Record<string, unknown>; arms: string[]; tasks: { id: string; assertions: string[]; authoring: boolean }[]; repeats: number; targeted?: string; equivalent: Set<string>; assertions?: Record<string, number>; contrasts: { task: string; arms: string[] }[] };


const GUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const GUID_LINE = /^guid:\s*([0-9a-f-]{36})\s*$/gm;

// The nearest folder named `name` in the eval folder's own ancestry (the package root holds 10-intent beside 11-requirements).
function nearest(directory: string, name: string): string | undefined {
  for (let here = directory; ; here = dirname(here)) {
    if (existsSync(join(here, name)) && statSync(join(here, name)).isDirectory()) return join(here, name);
    if (dirname(here) === here) return undefined;
  }
}

// The guids declared in the frontmatter of the text files under a folder (node_modules and dist are not part of the package's own text).
function guidsIn(directory: string | undefined): Set<string> {
  const found = new Set<string>();
  if (!directory) return found;
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === 'dist') continue;
    const path = join(directory, entry.name);
    if (entry.isDirectory()) { for (const guid of guidsIn(path)) found.add(guid); continue; }
    if (!/\.(md|ts|json)$/.test(entry.name)) continue;
    for (const match of readFileSync(path, 'utf8').matchAll(GUID_LINE)) found.add(match[1]);
  }
  return found;
}

const list = (value: unknown): unknown[] | undefined => (value === undefined ? [] : Array.isArray(value) ? value : undefined);

// REQ10: a task is derived from the capability's intent (WHY it exists), may cite requirements (WHAT), and never anything below.
// INT3 of this package is about whether guidance improves agent performance. A citation cannot cover it (REQ24): the task declares what is contrasted
// and the run records the measurement. Gain, no gain and loss are all findings; the standard never requires a gain. This governs a task's citation only:
// an evaluation-level `kaal.intent` statement is another mechanism and is left as it is, so the accepted RH2 and RH3 keep their verdicts.
const IMPROVEMENT_INTENT = '76102947-605a-4d00-bbbe-e9c22efda4b0';

// A contrast is fair when it is declared before any run and cannot predetermine the winner (CPO, #5263): the same information in every arm,
// a measure that is the scorer's count of passed assertions, and at least one assertion that the Bare arm can pass.
function judgeContrast(id: string, task: Record<string, unknown>, assertions: number, facts: Facts, fail: Diagnostic[], unknown: Diagnostic[]): boolean {
  const invalid = (message: string) => void fail.push({ code: 'CONTRAST_INVALID', message: `eval ${id}: ${message}` });
  if (task.contrast === undefined) {
    unknown.push({ code: 'INTENT_UNEVIDENCED', message: `eval ${id}: cites the intent about improvement (${IMPROVEMENT_INTENT}) without kaal.tasks.${id}.contrast: a citation is no evidence that guidance improves performance` });
    return false;
  }
  const contrast = task.contrast;
  if (!isObject(contrast)) { invalid('kaal.tasks.<id>.contrast is an object: arms, question, measure, adds, sameInformation, bareAssertions'); return false; }
  const before = fail.length;
  const arms = Array.isArray(contrast.arms) ? contrast.arms.map(String) : [];
  if (!arms.includes(BASS[0]) || arms.length < 2 || arms.some((arm) => !BASS.includes(arm)) || new Set(arms).size !== arms.length) invalid('contrast.arms names bare and at least one guided arm (agents, skill or script), each once');
  if (!nonEmpty(contrast.question)) invalid('contrast.question states what is asked: does the guidance improve the outcome');
  if (!nonEmpty(contrast.measure)) invalid('contrast.measure states the outcome measure, the same for every arm');
  if (!nonEmpty(contrast.adds)) invalid('contrast.adds states what the guided arms add (method, structure, checks, tooling)');
  if (contrast.sameInformation !== true) invalid('contrast.sameInformation is true: every fact the task needs is in the prompt or the shared files of every arm, guidance adds none');
  const bare = Array.isArray(contrast.bareAssertions) ? contrast.bareAssertions : [];
  if (bare.length === 0 || bare.some((index) => !Number.isInteger(index) || (index as number) < 0 || (index as number) >= assertions)) invalid('contrast.bareAssertions lists the assertions (by index) that the Bare arm can plausibly pass: the measure does not predetermine the winner');
  if (fail.length > before) return false;
  facts.contrasts.push({ task: id, arms });
  return true;
}

function judgeSources(directory: string, tasks: Record<string, unknown>, ids: string[], evalLevel: unknown, facts: Facts, fail: Diagnostic[], unknown: Diagnostic[]): void {
  const intentFolder = nearest(directory, '10-intent');
  const root = intentFolder ? dirname(intentFolder) : undefined;
  const requirementFolder = root && existsSync(join(root, '11-requirements')) ? join(root, '11-requirements') : nearest(directory, '11-requirements');
  const packageRoot = root ?? (requirementFolder ? dirname(requirementFolder) : undefined);
  const intents = guidsIn(intentFolder);
  const requirements = guidsIn(requirementFolder);
  const below = new Set<string>();
  if (packageRoot) for (const name of readdirSync(packageRoot)) if (/^1[2-9]-/.test(name) && statSync(join(packageRoot, name)).isDirectory()) for (const guid of guidsIn(join(packageRoot, name))) below.add(guid);
  const cited = new Set<string>();
  let unreadable = false;
  let requirementsUnreadable = false;
  for (const id of ids) {
    const task = isObject(tasks[id]) ? tasks[id] : {};
    for (const field of ['architecture', 'source']) {
      const value = task[field];
      if (value !== undefined && !(Array.isArray(value) && value.length === 0)) fail.push({ code: 'TASK_SOURCE', message: `eval ${id}: \`${field}\` is cited; architecture, source or anything below is never a task source` });
    }
    const intent = list(task.intent), asked = list(task.requirements);
    if (intent === undefined || asked === undefined) { fail.push({ code: 'INTENT_INVALID', message: `eval ${id}: intent and requirements are lists of guids` }); continue; }
    if (intent.length === 0) fail.push({ code: 'TASK_INTENT_MISSING', message: `eval ${id}: the task cites no intent (kaal.tasks.${id}.intent); a task is derived from why the capability exists` });
    let evidenced = true;
    if (intent.includes(IMPROVEMENT_INTENT)) {
      const own = (facts.assertions ?? {})[id] ?? 0;
      evidenced = judgeContrast(id, task, own, facts, fail, unknown);
    }
    for (const value of intent) {
      if (typeof value !== 'string' || !GUID.test(value)) { fail.push({ code: 'INTENT_INVALID', message: `eval ${id}: "${String(value)}" is not an intent guid` }); continue; }
      if (value !== IMPROVEMENT_INTENT || evidenced) cited.add(value);
      if (below.has(value)) fail.push({ code: 'TASK_SOURCE', message: `eval ${id}: ${value} lives in architecture or source, which is never a task source` });
      else if (!intentFolder) unreadable = true;
      else if (!intents.has(value)) fail.push({ code: 'INTENT_UNKNOWN', message: `eval ${id}: intent ${value} is in no file of 10-intent` });
    }
    for (const value of asked) {
      if (typeof value === 'string' && GUID.test(value) && below.has(value)) { fail.push({ code: 'TASK_SOURCE', message: `eval ${id}: ${value} lives in architecture or source, which is never a task source` }); continue; }
      if (typeof value !== 'string' || !GUID.test(value)) { fail.push({ code: 'REQUIREMENT_UNKNOWN', message: `eval ${id}: "${String(value)}" is not a requirement guid` }); continue; }
      if (!requirementFolder) requirementsUnreadable = true;
      else if (!requirements.has(value)) fail.push({ code: 'REQUIREMENT_UNKNOWN', message: `eval ${id}: requirement ${value} is in no file of 11-requirements` });
    }
  }
  // An intent that the evaluation as a whole exercises (`kaal.intent`: { guid, covers }) counts for coverage only, never for a task's own citation.
  if (evalLevel !== undefined) {
    const entries = Array.isArray(evalLevel) ? evalLevel : undefined;
    if (!entries) fail.push({ code: 'INTENT_INVALID', message: 'kaal.intent is a list of { guid, covers }' });
    for (const entry of entries ?? []) {
      const guid = isObject(entry) ? entry.guid : undefined;
      if (typeof guid !== 'string' || !GUID.test(guid)) { fail.push({ code: 'INTENT_INVALID', message: `kaal.intent: "${String(guid)}" is not an intent guid` }); continue; }
      if (!isObject(entry) || !nonEmpty(entry.covers)) fail.push({ code: 'INTENT_INVALID', message: `kaal.intent: ${guid} says nothing of how the evaluation exercises it (covers)` });
      cited.add(guid);
      if (below.has(guid)) fail.push({ code: 'TASK_SOURCE', message: `kaal.intent: ${guid} lives in architecture or source, which is never a task source` });
      else if (!intentFolder) unreadable = true;
      else if (!intents.has(guid)) fail.push({ code: 'INTENT_UNKNOWN', message: `kaal.intent: intent ${guid} is in no file of 10-intent` });
    }
  }
  if (unreadable) unknown.push({ code: 'INTENT_UNREADABLE', message: 'no 10-intent folder is found above the eval folder: the cited intent cannot be judged' });
  if (requirementsUnreadable) unknown.push({ code: 'REQUIREMENT_UNREADABLE', message: 'no 11-requirements folder is found above the eval folder: the cited requirements cannot be judged' });
  for (const guid of intents) if (!cited.has(guid)) unknown.push({ code: 'INTENT_UNCOVERED', message: `intent ${guid} is exercised by no task of this eval` });
}

// An authoring task declares, before any run, the criteria its artifact is judged by (REQ10).
function judgeQuality(id: string, task: Record<string, unknown>, fail: Diagnostic[]): void {
  const quality = Array.isArray(task.quality) ? task.quality : [];
  const sound = quality.length > 0 && quality.every((criterion) => isObject(criterion) && nonEmpty(criterion.id) && nonEmpty(criterion.text)
    && Number.isInteger(criterion.scale) && (criterion.scale as number) >= 1 && isObject(criterion.anchors) && Object.keys(criterion.anchors).length > 0);
  if (!sound) fail.push({ code: 'QUALITY_UNDECLARED', message: `eval ${id}: an authoring task declares its quality criteria before the run (id, text, scale and anchors each)` });
}

// A targeted definition runs fewer repeats than the standard asks, on purpose. It is evidence, not a bypass: the earlier evaluation is identifiable,
// the scope is justified by what changed, and the approval is named. The gate checks what a reader can check; whether the evidence is true and the
// approval real is the review of the pull request that merges the definition (REQ19).
const AGENT_FACING = /^(AGENTS\.md|skills\/|scripts\/|dist\/skills\/)/;
function judgeTargeted(directory: string, targeted: unknown, facts: Facts, fail: Diagnostic[], notes: Diagnostic[]): void {
  notes.push({ code: 'TARGETED_NOT_FULL', message: 'a targeted result is not equivalent to a full evaluation' });
  if (!isObject(targeted)) return void fail.push({ code: 'TARGETED_INVALID', message: 'kaal.targeted is an object: against, reason, basis, approval' });
  facts.targeted = nonEmpty(targeted.against) ? String(targeted.against) : undefined;
  if (!nonEmpty(targeted.against)) fail.push({ code: 'TARGETED_INVALID', message: 'kaal.targeted.against names the earlier rehearsal that this one narrows' });
  if (!nonEmpty(targeted.reason)) fail.push({ code: 'TARGETED_INVALID', message: 'kaal.targeted.reason states why the narrower scope is justified' });
  const approval = isObject(targeted.approval) ? targeted.approval : {};
  if (!nonEmpty(approval.by) || !nonEmpty(approval.ref)) fail.push({ code: 'TARGETED_APPROVAL_MISSING', message: 'kaal.targeted.approval names who approved the scope (by) and where (ref), before execution' });
  const basis = isObject(targeted.basis) ? targeted.basis : undefined;
  const changed = basis && Array.isArray(basis.changed) ? basis.changed.filter(nonEmpty).map(String) : [];
  if (!basis || changed.length === 0) fail.push({ code: 'TARGETED_BASIS_MISSING', message: 'kaal.targeted.basis.changed lists the files that differ between the two artifacts' });
  for (const file of changed) {
    if (AGENT_FACING.test(file)) fail.push({ code: 'TARGETED_AGENT_FACING_CHANGE', message: `${file} is read or run by an agent: a change to it is not a targeted scope` });
  }
  if (!facts.targeted) return;
  // The earlier evaluation: a sibling rehearsal of the package, itself conforming, never targeted, and run at least once.
  const earlier = /^[A-Za-z0-9_-]+$/.test(facts.targeted) ? join(dirname(directory), facts.targeted) : undefined;
  const definition = earlier && existsSync(join(earlier, 'evals.json')) ? readJson(join(earlier, 'evals.json')) : undefined;
  const kaal = isObject(definition) && isObject(definition.kaal) ? definition.kaal : undefined;
  const runs = earlier && existsSync(join(earlier, 'runs')) ? readdirSync(join(earlier, 'runs')).filter((name) => existsSync(join(earlier, 'runs', name, 'run.json'))) : [];
  const kept = basis && isObject(basis.run) && nonEmpty(basis.run.ref);
  if (!earlier || !kaal || (runs.length === 0 && !kept)) return void fail.push({ code: 'TARGETED_AGAINST_UNKNOWN', message: `${facts.targeted} is not an earlier rehearsal of this package that has been run` });
  if (kaal.targeted !== undefined) return void fail.push({ code: 'TARGETED_AGAINST_UNKNOWN', message: `${facts.targeted} is itself targeted: narrowing does not chain` });
  // An exploratory result is never a qualifying baseline, however it passes its own gate and whatever run it retains.
  if (kaal.exploratory !== undefined) return void fail.push({ code: 'TARGETED_AGAINST_INVALID', message: `${facts.targeted} is exploratory: an exploratory evaluation is not a qualifying baseline, narrowing needs a full evaluation` });
  const judged = judgeEval(earlier, { definitionOnly: true });
  const notPassing = [...judged.fail, ...judged.unknown];
  if (notPassing.length > 0) fail.push({ code: 'TARGETED_AGAINST_INVALID', message: `${facts.targeted} does not PASS the definition gate itself (${notPassing[0].code}): the earlier evaluation must satisfy the full standard, an UNKNOWN does not qualify` });
  const pinned = isObject(kaal.digests) ? kaal.digests : {};
  const from = basis && isObject(basis.from) ? basis.from : {};
  const same = Object.keys(pinned).length > 0 && Object.keys(pinned).every((key) => from[key] === pinned[key]);
  if (basis && !same) fail.push({ code: 'TARGETED_BASIS_MISMATCH', message: `kaal.targeted.basis.from is not the digests that ${facts.targeted} pinned` });
}

// An exploratory definition says what it observes and what it does not claim (REQ27). It is legitimate, bounded and never a qualification.
// An arm it leaves out is declared equivalent to an earlier arm that is itself executed: no chain, no repeat, no self-reference.
function judgeExploratory(exploratory: unknown, targeted: unknown, facts: Facts, fail: Diagnostic[], notes: Diagnostic[]): boolean {
  notes.push({ code: 'EXPLORATORY_NOT_QUALIFYING', message: 'this result is exploratory: a PASS means the definition and the evidence are structurally consistent, it is not a qualification, supports no claim of statistical generalisation and must not be read as one' });
  const before = fail.length;
  const invalid = (message: string) => void fail.push({ code: 'EXPLORATORY_INVALID', message });
  if (!isObject(exploratory)) { invalid('kaal.exploratory is an object: question, limits, basis, and optionally equivalent'); return false; }
  for (const field of ['question', 'limits', 'basis']) {
    if (!nonEmpty(exploratory[field])) invalid(`kaal.exploratory.${field} is missing or empty`);
  }
  if (targeted !== undefined) invalid('kaal.exploratory and kaal.targeted answer different questions: declare one');
  if (exploratory.equivalent !== undefined) {
    if (!Array.isArray(exploratory.equivalent)) invalid('kaal.exploratory.equivalent is a list of { arm, to, reason }');
    else {
      const entries = exploratory.equivalent;
      const declared = new Set(entries.filter(isObject).map((entry) => String(entry.arm)));
      const seen = new Set<string>();
      for (const entry of entries) {
        if (!isObject(entry) || !nonEmpty(entry.arm) || !nonEmpty(entry.to) || !nonEmpty(entry.reason)) { invalid('each kaal.exploratory.equivalent entry is an object with a non-empty arm, to and reason'); continue; }
        const arm = String(entry.arm);
        const to = String(entry.to);
        if (seen.has(arm)) invalid(`kaal.exploratory.equivalent lists ${arm} more than once`);
        seen.add(arm);
        if (arm === BASS[0] || !BASS.includes(arm)) invalid(`kaal.exploratory.equivalent: ${arm} cannot be left out: only agents, skill or script can be equivalent to an earlier arm`);
        else if (!BASS.includes(to) || BASS.indexOf(to) >= BASS.indexOf(arm)) invalid(`kaal.exploratory.equivalent: ${arm} is equivalent to ${to}, which is not an earlier arm`);
        else if (declared.has(to)) invalid(`kaal.exploratory.equivalent: ${arm} is equivalent to ${to}, which is itself declared equivalent: an equivalence stands on an executed arm`);
        else facts.equivalent.add(arm);
      }
    }
  }
  return fail.length === before;
}

function judgeDefinition(directory: string, fail: Diagnostic[], unknown: Diagnostic[], notes: Diagnostic[], facts: Facts): void {
  const definition = readJson(join(directory, 'evals.json'));
  if (!isObject(definition) || !Array.isArray(definition.evals) || definition.evals.length === 0) {
    return void fail.push({ code: 'EVAL_FILES', message: 'evals.json is missing or has no evals' });
  }
  const kaal = isObject(definition.kaal) ? definition.kaal : {};
  const digests = isObject(kaal.digests) ? kaal.digests : {};
  facts.digests = digests;
  if (Object.keys(digests).length === 0) fail.push({ code: 'SETUP_MISSING', message: 'kaal.digests pins no digest' });
  for (const [key, value] of Object.entries(digests)) {
    if (!isDigest(value)) fail.push({ code: 'DIGEST_INVALID', message: `kaal.digests.${key} is not a digest (an algorithm and an encoded value of its length)` });
  }
  const arms = Array.isArray(kaal.arms) ? kaal.arms : [];
  const bass = arms.length === BASS.length && arms.every((arm, index) => isObject(arm) && arm.id === BASS[index] && nonEmpty(arm.couldShow) && nonEmpty(arm.gives));
  if (!bass) fail.push({ code: 'ARMS_BASS', message: 'kaal.arms is BASS: bare, agents, skill, script in this order, each saying what it gives and what the step could show' });
  const binaries = Array.isArray(kaal.binaries) ? kaal.binaries.filter((name) => nonEmpty(name)).map(String) : undefined;
  if (!binaries) fail.push({ code: 'SETUP_MISSING', message: 'kaal.binaries lists the commands the package ships (it may be empty)' });
  if (!Array.isArray(kaal.expectedUnknown)) fail.push({ code: 'SETUP_MISSING', message: 'kaal.expectedUnknown is missing' });
  if ('model' in kaal || (Array.isArray(kaal.arms) && kaal.arms.some((arm) => isObject(arm) && 'model' in arm))) {
    fail.push({ code: 'NOT_AGNOSTIC', message: 'the definition names no model' });
  }
  facts.arms = Array.isArray(kaal.arms) ? kaal.arms.filter(isObject).map((arm) => String(arm.id)) : [];
  judgeIds('arm', Array.isArray(kaal.arms) ? kaal.arms.map((arm) => (isObject(arm) ? arm.id : undefined)) : [], fail);
  judgeIds('eval', (definition.evals as unknown[]).map((item) => (isObject(item) ? item.id : undefined)), fail);
  const tasks = isObject(kaal.tasks) ? kaal.tasks : {};
  const repeats = kaal.repeats === undefined ? 1 : kaal.repeats;
  if (!Number.isInteger(repeats) || (repeats as number) < 1) fail.push({ code: 'REPEATS_TOO_FEW', message: 'kaal.repeats is a whole number of at least 1' });
  else facts.repeats = repeats as number;
  const authoring = Object.values(tasks).some((task) => isObject(task) && task.kind === 'authoring');
  const exploratory = kaal.exploratory !== undefined ? judgeExploratory(kaal.exploratory, kaal.targeted, facts, fail, notes) : false;
  if (kaal.targeted !== undefined) judgeTargeted(directory, kaal.targeted, facts, fail, notes);
  else if (!exploratory && authoring && facts.repeats < 3) fail.push({ code: 'REPEATS_TOO_FEW', message: 'an authoring eval repeats each cell at least 3 times (kaal.repeats)' });
  for (const item of definition.evals as unknown[]) {
    if (!isObject(item)) continue;
    const id = String(item.id);
    const prompt = typeof item.prompt === 'string' ? item.prompt : '';
    const assertions = Array.isArray(item.assertions) ? item.assertions : [];
    const own = isObject(tasks[id]) ? tasks[id] : {};
    facts.tasks.push({ id, assertions: assertions.map(String), authoring: own.kind === 'authoring' });
    (facts.assertions ??= {})[id] = assertions.length;
    if (own.kind === 'authoring') judgeQuality(id, own, fail);
    // A task states an outcome, never the route: no prompt or assertion names a command that the first arms do not have.
    for (const text of [prompt, ...assertions.map(String)]) {
      const named = (binaries ?? []).find((name) => text.includes(name));
      if (named) { fail.push({ code: 'TASK_ROUTE', message: `eval ${id}: "${named}" is named in the prompt or an assertion; a task states the outcome, not the command` }); break; }
    }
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
  judgeSources(directory, tasks, facts.tasks.map((task) => task.id), kaal.intent, facts, fail, unknown);
}

// A readable, non-empty JSON object, or undefined: missing evidence is UNKNOWN, never a pass.
function evidence(path: string, what: string, unknown: Diagnostic[]): Record<string, unknown> | undefined {
  if (!existsSync(path)) { unknown.push({ code: 'RUN_CELL_MISSING', message: `${what} is missing` }); return undefined; }
  const value = readJson(path);
  if (!isObject(value) || Object.keys(value).length === 0) { unknown.push({ code: 'RUN_EVIDENCE_EMPTY', message: `${what} is empty or not valid JSON` }); return undefined; }
  return value;
}

// Counts of one grading, checked against the task's assertions and its own summary. Returns passed/failed when it reconciles.
function judgeGrading(grading: Record<string, unknown>, assertions: string[], where: string, fail: Diagnostic[]): { passed: number; failed: number } | undefined {
  const results = Array.isArray(grading.assertion_results) ? grading.assertion_results.filter(isObject) : [];
  if (results.length !== assertions.length) {
    fail.push({ code: 'RUN_COUNTS', message: `${where}: the grading lists ${results.length} assertions, the task has ${assertions.length}` });
    return undefined;
  }
  if (results.some((result, index) => result.text !== assertions[index] || typeof result.passed !== 'boolean')) {
    fail.push({ code: 'RUN_GRADING', message: `${where}: the grading is not of the task's assertions (text and passed each)` });
    return undefined;
  }
  const passed = results.filter((result) => result.passed === true).length;
  const summary = isObject(grading.summary) ? grading.summary : {};
  if (summary.passed !== passed || summary.failed !== results.length - passed || summary.total !== results.length) {
    fail.push({ code: 'RUN_COUNTS', message: `${where}: the summary does not reconcile with the assertion results` });
    return undefined;
  }
  return { passed, failed: results.length - passed };
}

// A run is attributable to the definition it was made under: its snapshot (`runs/<id>/evals.json`) matches the digest it records.
// Returns whether the latest run is attributable to the current definition; when it is not, nothing else of it is judged (the current definition has not been run).
// A snapshot that is absent is missing evidence (UNKNOWN for the latest run); one that contradicts its digest is a contradiction (FAIL).
function judgeSnapshot(base: string, name: string, run: Record<string, unknown>, current: string | undefined, latest: boolean, fail: Diagnostic[], unknown: Diagnostic[]): boolean {
  const recorded = isObject(run.definition) ? run.definition.digest : undefined;
  const snapshot = join(base, 'evals.json');
  if (recorded === undefined) {
    if (latest) unknown.push({ code: 'RUN_DEFINITION_CHANGED', message: `runs/${name} records no definition.digest: it is not attributable to the current definition` });
    return false;
  }
  if (!existsSync(snapshot)) {
    if (latest) unknown.push({ code: 'RUN_DEFINITION_CHANGED', message: `runs/${name} holds no snapshot of the definition it ran under: it is not attributable to the current definition` });
    else fail.push({ code: 'RUN_SNAPSHOT', message: `runs/${name}: it records a definition digest but holds no snapshot of the definition` });
    return false;
  }
  if (!isDigest(recorded) || sri(readFileSync(snapshot)) !== recorded) {
    fail.push({ code: 'RUN_SNAPSHOT', message: `runs/${name}: its snapshot of the definition does not match the digest it records` });
    return false;
  }
  if (latest && recorded !== current) {
    unknown.push({ code: 'RUN_DEFINITION_CHANGED', message: `runs/${name} was made under another definition than the current evals.json` });
    return false;
  }
  return true;
}

// The benchmark's per-arm entries, read only to see whether an arm declared equivalent has results; unreadable is empty here and judged elsewhere.
function benchmark0(base: string): Record<string, unknown> {
  const benchmark = readJson(join(base, 'benchmark.json'));
  return isObject(benchmark) && isObject(benchmark.arms) ? benchmark.arms : {};
}

function judgeRuns(directory: string, guid: string | undefined, facts: Facts, fail: Diagnostic[], unknown: Diagnostic[]): void {
  const runsDirectory = join(directory, 'runs');
  const runs = existsSync(runsDirectory) ? readdirSync(runsDirectory).filter((name) => statSync(join(runsDirectory, name)).isDirectory()) : [];
  // A declared contrast is evidence only once a run made under the current definition records its measurement (REQ24).
  const unmeasured = (why: string) => { for (const { task } of facts.contrasts) unknown.push({ code: 'INTENT_UNEVIDENCED', message: `the contrast of eval ${task} has no recorded measurement: ${why}` }); };
  if (runs.length === 0) { unmeasured('no run is recorded'); return void unknown.push({ code: 'RUN_MISSING', message: 'no run is recorded under runs/' }); }
  const current = existsSync(join(directory, 'evals.json')) ? sri(readFileSync(join(directory, 'evals.json'))) : undefined;
  const newest = [...runs].sort().at(-1);
  for (const name of [...runs].sort()) {
    const latest = name === newest;
    const base = join(runsDirectory, name);
    for (const file of files(base)) {
      const leaf = file.slice(file.lastIndexOf('/') + 1);
      if (leaf.endsWith('.json') && !RESULT_FILES.has(leaf) && !relative(base, file).split('/').includes('work')) {
        fail.push({ code: 'RUN_FILE_NAME', message: `${relative(directory, file)}: results are named run.json, benchmark.json, grading.json, timing.json` });
      }
    }
    const run = readJson(join(base, 'run.json'));
    if (!isObject(run)) { if (latest) { unmeasured(`runs/${name} has no readable run.json`); unknown.push({ code: 'RUN_MISSING', message: `runs/${name} has no readable run.json` }); } continue; }
    if (!latest) {
      // History: attributable to its own definition, and not judged against the current one.
      judgeSnapshot(base, name, run, current, false, fail, unknown);
      continue;
    }
    if (!isObject(run.definition) || run.definition.guid !== guid) fail.push({ code: 'RUN_DEFINITION', message: `runs/${name} does not point at the marker's guid` });
    // A latest run that is not attributable to the current definition is UNKNOWN: it is not compared with the current pins or assertions.
    if (!judgeSnapshot(base, name, run, current, true, fail, unknown)) { unmeasured(`runs/${name} is not attributable to the current definition`); continue; }
    // Identity is the digest value the run observed, equal to the pinned one; a word like MATCH is not a digest.
    const observed = isObject(run.digests) ? run.digests : {};
    for (const [key, pinned] of Object.entries(facts.digests)) {
      if (observed[key] === undefined) unknown.push({ code: 'RUN_DIGEST_MISSING', message: `runs/${name} records no ${key} digest` });
      else if (!isDigest(observed[key])) fail.push({ code: 'DIGEST_INVALID', message: `runs/${name}: the ${key} digest is not a digest` });
      else if (!isDigest(pinned)) continue; // already reported against the definition, nothing to compare
      else if (observed[key] !== pinned) fail.push({ code: 'RUN_DIGEST', message: `runs/${name}: the ${key} digest differs from the pinned one` });
    }
    if (facts.targeted !== undefined && !(isObject(run.targeted) && run.targeted.equivalentToFull === false && run.targeted.against === facts.targeted)) unknown.push({ code: 'RUN_TARGETED_MISSING', message: `runs/${name} does not record targeted: { against: the approved earlier evaluation, equivalentToFull: false }: a targeted result is not equivalent to a full evaluation` });
    if (run.complete !== true) unknown.push({ code: 'RUN_INCOMPLETE', message: `runs/${name} is not complete` });
    // Every expected cell (each arm for each task) holds its grading and timing; the benchmark reconciles with the gradings.
    const totals = new Map<string, { passed: number; failed: number }>();
    const broken = new Set<string>();
    for (const arm of facts.arms) {
      if (facts.equivalent.has(arm)) {
        // Declared equivalent: not executed, no cell is required, nothing is counted. Results for it contradict the declaration.
        const stated = benchmark0(base)[arm];
        if ((existsSync(join(base, arm)) && files(join(base, arm)).length > 0) || stated !== undefined) {
          fail.push({ code: 'EQUIVALENT_ARM_HAS_RESULTS', message: `runs/${name}: ${arm} is declared equivalent to an earlier arm and was not executed, yet the run holds results for it` });
        }
        continue;
      }
      totals.set(arm, { passed: 0, failed: 0 });
      for (const task of facts.tasks) {
        // A cell is <arm>/<task>/ when each runs once, and <arm>/<task>/<k>/ for every declared repeat.
        const repeated = facts.repeats > 1;
        for (let k = 1; k <= facts.repeats; k += 1) {
          const cell = repeated ? join(base, arm, task.id, String(k)) : join(base, arm, task.id);
          const where = `runs/${name}/${arm}/${task.id}${repeated ? `/${k}` : ''}`;
          const grading = evidence(join(cell, 'grading.json'), `${where}/grading.json`, unknown);
          const timing = evidence(join(cell, 'timing.json'), `${where}/timing.json`, unknown);
          const counted = grading ? judgeGrading(grading, task.assertions, where, fail) : undefined;
          if (task.authoring && (!existsSync(join(cell, 'work')) || files(join(cell, 'work')).length === 0)) {
            unknown.push({ code: 'RUN_WORK_MISSING', message: `${where}/work/ keeps nothing of the agent's work` });
          }
          if (!grading || !timing || !counted) { broken.add(arm); continue; }
          const total = totals.get(arm)!;
          total.passed += counted.passed;
          total.failed += counted.failed;
        }
      }
    }
    // The measurement of a declared contrast: the grading of every contrasted arm for that task, in every declared repeat.
    for (const { task, arms } of facts.contrasts) {
      const missing = arms.filter((arm) => !facts.equivalent.has(arm)).flatMap((arm) => Array.from({ length: facts.repeats }, (_, index) => join(base, arm, task, ...(facts.repeats > 1 ? [String(index + 1)] : []), 'grading.json')))
        .filter((path) => !isObject(readJson(path)));
      if (missing.length > 0) unknown.push({ code: 'INTENT_UNEVIDENCED', message: `runs/${name} records no measurement of the contrast of eval ${task} for ${missing.length} cell(s) (${relative(base, missing[0])}): the intent about improvement is not evidenced` });
    }
    const benchmark = evidence(join(base, 'benchmark.json'), `runs/${name}/benchmark.json`, unknown);
    const benchmarkArms = isObject(benchmark?.arms) ? benchmark.arms : {};
    if (benchmark) for (const [arm, total] of totals) {
      if (broken.has(arm)) continue;
      const stated = isObject(benchmarkArms[arm]) ? benchmarkArms[arm] : undefined;
      if (!stated) unknown.push({ code: 'RUN_EVIDENCE_EMPTY', message: `runs/${name}/benchmark.json has no counts for arm ${arm}` });
      else if (stated.passed !== total.passed || stated.failed !== total.failed || stated.total !== total.passed + total.failed) {
        fail.push({ code: 'RUN_COUNTS', message: `runs/${name}/benchmark.json counts for arm ${arm} do not reconcile with its gradings` });
      }
    }
  }
}

export function judgeEval(directory: string, options: { definitionOnly?: boolean } = {}): EvalJudgement {
  const out: EvalJudgement = { fail: [], unknown: [], notes: [] };
  const top = readdirSync(directory, { withFileTypes: true });
  for (const entry of top) {
    if (entry.isFile() && entry.name.endsWith('.json') && entry.name !== 'evals.json') {
      out.fail.push({ code: 'EVAL_FILES', message: `${entry.name}: the definition is evals.json and a marker, nothing else` });
    }
  }
  if (!existsSync(join(directory, 'evals.json'))) out.fail.push({ code: 'EVAL_FILES', message: 'evals.json is missing' });
  judgeMarker(directory, out.fail, out);
  const facts: Facts = { digests: {}, arms: [], tasks: [], repeats: 1, equivalent: new Set(), contrasts: [] };
  if (existsSync(join(directory, 'evals.json'))) judgeDefinition(directory, out.fail, out.unknown, out.notes, facts);
  // The definition check reads no run: runs/ is not even enumerated.
  for (const file of files(directory, options.definitionOnly ? ['runs'] : [])) {
    if (BINARY_EXTENSIONS.test(file) || readFileSync(file).subarray(0, 8000).includes(0)) {
      out.fail.push({ code: 'BINARY_IN_DEFINITION', message: `${relative(directory, file)}: no binary goes in git` });
    }
  }
  if (!options.definitionOnly) judgeRuns(directory, out.guid, facts, out.fail, out.unknown);
  return out;
}
