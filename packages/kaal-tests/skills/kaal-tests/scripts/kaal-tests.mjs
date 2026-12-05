#!/usr/bin/env node
import { constants, copyFileSync, cpSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { basename, dirname, extname, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

function installFile(source, target) {
  if (fileURLToPath(source) === target) return;
  mkdirSync(dirname(target), { recursive: true });
  try {
    copyFileSync(source, target, constants.COPYFILE_EXCL);
  } catch (error) {
    if (error.code !== 'EEXIST') throw error;
    if (!readFileSync(source).equals(readFileSync(target))) {
      throw new Error(`Deployment file already exists with different content: ${target}`);
    }
  }
}


const CODE = ['.js', '.mjs', '.cjs', '.ts', '.mts', '.cts'];
const SKIP = new Set(['node_modules', '.git', 'dist', 'fixtures', '20-learnings']);

// The installed script must work where it is: SHARES (bundled with this package) goes beside it, where the script's import resolves it.
function installShares(deployment) {
  const entry = fileURLToPath(import.meta.resolve('@kaihacksai/kaal-shares'));
  const root = dirname(dirname(entry));
  const target = resolve(deployment, 'node_modules', '@kaihacksai', 'kaal-shares');
  cpSync(root, target, { recursive: true, filter: (source) => !/[\\/]node_modules$/.test(source) });
}

function walk(dir, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (SKIP.has(entry.name)) continue;
    const path = resolve(dir, entry.name);
    if (entry.isDirectory()) walk(path, out);
    else out.push(path);
  }
  return out;
}

function listOf(value) {
  const inner = value.trim().replace(/^\[/, '').replace(/\]$/, '');
  return inner.split(',').map((item) => item.trim()).filter(Boolean);
}

function fields(block) {
  const out = {};
  for (const line of block.split(/\r?\n/)) {
    const match = /^([A-Za-z][\w-]*):\s*(.*)$/.exec(line);
    if (match) out[match[1]] = match[2].trim();
  }
  return out;
}

function caseFrontmatter(text) {
  const match = /^\/\*---\r?\n([\s\S]*?)\r?\n---\*\//.exec(text);
  return match ? { meta: fields(match[1]), rest: text.slice(match[0].length) } : undefined;
}

function targetFrontmatter(text) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(text);
  return match ? { meta: fields(match[1]), rest: text.slice(match[0].length) } : undefined;
}

// Blank the contents of comments and string literals, keeping each string in a table, so rules look at code only.
function codeOf(text) {
  const strings = [];
  let out = '';
  for (let i = 0; i < text.length; ) {
    const c = text[i];
    if (c === '/' && text[i + 1] === '/') { while (i < text.length && text[i] !== '\n') i++; continue; }
    if (c === '/' && text[i + 1] === '*') { const end = text.indexOf('*/', i + 2); i = end < 0 ? text.length : end + 2; continue; }
    if (c === '\'' || c === '"' || c === '`') {
      let j = i + 1;
      while (j < text.length && text[j] !== c) j += text[j] === '\\' ? 2 : 1;
      strings.push(text.slice(i + 1, j));
      out += ` S${strings.length - 1} `;
      i = j + 1;
      continue;
    }
    out += c;
    i++;
  }
  return { code: out, strings };
}

const RUNS = /\b(?:spawn|spawnSync|execFile|execFileSync|fork)\s*\(\s*process\.execPath\s*,\s*\[\s*S(\d+)/g;
const EXEC = /\b(?:exec|execSync)\s*\(\s*S(\d+)/g;
const READS = /\b(?:readFileSync|readFile|createReadStream)\s*\(\s*S(\d+)/g;

function matches(code, strings, pattern, test) {
  for (const match of code.matchAll(pattern)) if (test(strings[Number(match[1])])) return true;
  return false;
}

function checkTestCases(dir) {
  const root = resolve(dir);
  const files = walk(root);
  const cases = [];
  const targets = [];
  for (const file of files) {
    const ext = extname(file);
    if (CODE.includes(ext)) {
      const text = readFileSync(file, 'utf8');
      const front = caseFrontmatter(text);
      if (front) cases.push({ file, text, ...front, verifies: listOf(front.meta.verifies ?? '') });
    } else if (ext === '.md') {
      const text = readFileSync(file, 'utf8');
      const front = targetFrontmatter(text);
      const named = /^(REQ|NFR|G|B|INT|ARC)\d+/.test(basename(file));
      if (front && (front.meta.id || front.meta.guid || named)) targets.push({ file, text, ...front });
      else if (named) targets.push({ file, text, meta: {}, rest: text });
    }
  }
  const violations = [];
  const flag = (file, rule) => violations.push({ file: relative(root, file).split('\\').join('/'), rule });
  const byGuid = new Map(targets.filter((t) => t.meta.guid).map((t) => [t.meta.guid, t]));
  const verified = new Set(cases.flatMap((c) => c.verifies));
  const caseIds = cases.map((c) => c.meta.id).filter(Boolean);
  const caseGuids = cases.map((c) => c.meta.guid).filter(Boolean);
  for (const c of cases) {
    const { code, strings } = codeOf(c.rest);
    if (matches(code, strings, RUNS, (s) => s === '--test') || matches(code, strings, EXEC, (s) => s.includes('--test'))) flag(c.file, 'runs-another-case');
    if (matches(code, strings, READS, (s) => /\.(?:tap|log|xml)$|report/i.test(s))) flag(c.file, 'reads-case-output');
    if (!/^TC[1-9]\d*$/.test(c.meta.id ?? '')) flag(c.file, 'case-id-invalid');
    if (c.verifies.length === 0) { flag(c.file, 'case-without-verifies'); continue; }
    const resolved = c.verifies.map((guid) => byGuid.get(guid));
    if (resolved.some((t) => !t)) flag(c.file, 'unresolved-verifies');
    if (resolved.some((t) => t && dirname(t.file) !== dirname(c.file))) flag(c.file, 'case-not-beside-target');
  }
  for (const t of targets) {
    if (!t.meta.id || !t.meta.guid) { flag(t.file, 'target-without-id-or-guid'); continue; }
    if (!verified.has(t.meta.guid)) flag(t.file, 'unverified-target');
    const body = t.rest;
    if (caseGuids.some((guid) => body.includes(guid)) || caseIds.some((id) => new RegExp(`\\b${id}\\b`).test(body))) flag(t.file, 'stored-reverse-link');
  }
  violations.sort((a, b) => (a.file + a.rule).localeCompare(b.file + b.rule));
  return { schema: 'kaal-tests/check-test-cases@1', violations };
}

// ---- observe: one Case by guid, or one retained run record, as the versioned Observer report ----

function findCase(dir, guid) {
  for (const file of walk(resolve(dir))) {
    if (!CODE.includes(extname(file))) continue;
    const front = caseFrontmatter(readFileSync(file, 'utf8'));
    if (front && front.meta.guid === guid) return file;
  }
  return undefined;
}

function tapFacts(output, status) {
  const blocks = output.split(/\r?\n(?=(?:not )?ok \d+ )/);
  let assertion = 0;
  let thrown = 0;
  let crashed = false;
  let passed = 0;
  let unsettled = 0;
  let tests = 0;
  for (const block of blocks) {
    const head = /^(not )?ok \d+ - .*?(# (?:SKIP|TODO).*)?$/m.exec(block);
    if (!head) continue;
    tests++;
    if (!head[1]) { if (head[2]) unsettled++; else passed++; continue; }
    if (/^\s*exitCode:/m.test(block) || /^\s*signal:\s*'/m.test(block)) crashed = true;
    else if (/code:\s*'ERR_ASSERTION'/.test(block)) assertion++;
    else thrown++;
  }
  if (/^# Error: .*uncaughtException/m.test(output)) crashed = true;
  const plan = /^1\.\.\d+/m.test(output);
  if (!plan && status !== 0) crashed = true;
  return { assertion, thrown, crashed, passed, unsettled, tests, plan };
}

function observeCase(dir, guid) {
  const file = findCase(dir, guid);
  if (!file) return { cases: { [guid]: 'UNKNOWN' }, execution: { [guid]: 'not-run' }, complete: false };
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  const result = spawnSync(process.execPath, ['--test', '--test-reporter=tap', file], { encoding: 'utf8', env });
  if (result.error) throw result.error;
  const facts = tapFacts(result.stdout ?? '', result.status);
  const failedExecution = facts.crashed || facts.thrown > 0 || (facts.tests === 0 && result.status !== 0);
  let outcome = 'UNKNOWN';
  if (facts.assertion > 0) outcome = 'RED';
  else if (!failedExecution && facts.passed > 0 && facts.unsettled === 0) outcome = 'GREEN';
  return {
    cases: { [guid]: outcome },
    execution: { [guid]: failedExecution ? 'failed' : 'succeeded' },
    complete: !facts.crashed && facts.plan && facts.tests > 0,
  };
}

function readJson(path) {
  try {
    return { value: JSON.parse(readFileSync(path, 'utf8')) };
  } catch (error) {
    return { reason: error.code === 'ENOENT' ? 'missing' : 'unreadable' };
  }
}

function observeRecord(record) {
  const path = resolve(record);
  const read = readJson(path);
  const value = read.value;
  const known = value && typeof value === 'object' && typeof value.run === 'string' && value.arms && typeof value.arms === 'object';
  if (!known) {
    const reason = read.reason ?? 'foreign';
    return { runs: { [record]: { record, status: 'unknown', reason } }, complete: false };
  }
  const arms = {};
  let complete = true;
  for (const [name, arm] of Object.entries(value.arms)) {
    const facts = { score: arm.score, suitePassing: arm.suitePassing };
    const report = typeof arm.report === 'string' ? readJson(resolve(dirname(path), arm.report)).value : undefined;
    if (report && Array.isArray(report.files)) {
      facts.evidence = 'observed';
      facts.outcomes = Object.fromEntries(report.files.map((f) => [f.file, { outcome: f.outcome, complete: f.runComplete }]));
    } else {
      facts.evidence = 'absent';
      complete = false;
    }
    if (facts.outcomes && (Object.keys(facts.outcomes).length === 0 || Object.values(facts.outcomes).some((f) => f.complete !== true))) complete = false;
    arms[name] = facts;
  }
  if (Object.keys(arms).length === 0) complete = false;
  const facts = { rehearsal: value.rehearsal, runtime: value.runtime, arms };
  return { runs: { [value.run]: { record, status: 'read', facts } }, complete };
}

function observe(args) {
  const SCHEMA = 'kaal-tests/observer@1';
  if (args[0] === '--record' && args.length === 2) {
    const { runs, complete } = observeRecord(args[1]);
    return { schema: SCHEMA, cases: {}, execution: {}, complete, runs };
  }
  if (args.length >= 1 && args.length <= 2 && !args[0].startsWith('--')) {
    return { schema: SCHEMA, ...observeCase(args[1] ?? '.', args[0]) };
  }
  return undefined;
}

// ---- verify <package-dir>: every Case of a package, one Observer report ----

function verifyPackage(dir) {
  const root = resolve(dir);
  const byGuid = new Map();
  const noGuid = [];
  for (const file of walk(root)) {
    if (!CODE.includes(extname(file))) continue;
    const front = caseFrontmatter(readFileSync(file, 'utf8'));
    if (!front || front.meta.verifies === undefined) continue;
    if (!front.meta.guid) noGuid.push(file);
    else byGuid.set(front.meta.guid, [...(byGuid.get(front.meta.guid) ?? []), file]);
  }
  const cases = {};
  const execution = {};
  let complete = byGuid.size + noGuid.length > 0;
  for (const file of noGuid) {
    cases[file] = 'UNKNOWN';
    execution[file] = 'not-run';
    complete = false;
  }
  for (const [guid, files] of byGuid) {
    if (files.length > 1) {
      cases[guid] = 'UNKNOWN';
      execution[guid] = 'not-run';
      complete = false;
      continue;
    }
    const one = observeCase(root, guid);
    cases[guid] = one.cases[guid];
    execution[guid] = one.execution[guid];
    if (one.cases[guid] === 'UNKNOWN' || !one.complete) complete = false;
  }
  return { schema: 'kaal-tests/observer@1', cases, execution, complete };
}

// The command contract (help, exit codes) comes from SHARES, a bundled dependency. It is loaded only where a command needs it, so `init` and `run` work without it.
async function loadShares() {
  return import('@kaihacksai/kaal-shares');
}

const HELP_SPEC = {
  command: 'kaal-tests',
  purpose: 'observe tests and report GREEN, RED or UNKNOWN as facts',
  usage: 'kaal-tests verify <guid> [<package-dir>] | verify <package-dir> | verify --record <file> | run <test-file> | check-test-cases <package-dir> | observe (deprecated alias of verify, removed before stable 0.0.1)',
  examples: ['kaal-tests verify <guid> .', 'kaal-tests verify packages/kaal-tests', 'kaal-tests check-test-cases packages/kaal-tests'],
};

// Evidence of one report as a SHARES outcome, with one precedence: FAIL when a Case was observed RED, else UNKNOWN when anything is incomplete, unknown or not run, else PASS.
function evidenceOf(report) {
  const outcomes = Object.values(report.cases ?? {});
  for (const run of Object.values(report.runs ?? {})) {
    for (const arm of Object.values(run.facts?.arms ?? {})) for (const f of Object.values(arm.outcomes ?? {})) outcomes.push(f.outcome);
  }
  if (outcomes.includes('RED')) return 'FAIL';
  if (report.complete !== true || outcomes.length === 0 && Object.keys(report.runs ?? {}).length === 0 || outcomes.some((o) => o !== 'GREEN')) return 'UNKNOWN';
  return 'PASS';
}

async function exitFor(report) {
  const shares = await loadShares();
  return shares.exitCodeOf(shares.createResult({ tool: 'kaal-tests verify', kind: 'deterministic', execution: 'COMPLETED', outcome: evidenceOf(report) }));
}

async function usageError(message) {
  const shares = await loadShares();
  console.error(`kaal-tests: ${message}`);
  return shares.exitCodeOf(shares.createResult({ tool: 'kaal-tests', kind: 'deterministic', execution: 'ERROR', diagnostics: [{ code: 'USAGE', message }] }));
}

// The subject a consumer declares for a report: TESTS records it verbatim and neither reads a repository nor checks an artifact.
function takeSubject(args) {
  const rest = [];
  const given = {};
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--revision' || args[i] === '--artifact') {
      const name = args[i].slice(2);
      if (i + 1 >= args.length || name in given) return { error: `${args[i]} needs exactly one value` };
      given[name] = args[++i];
    } else rest.push(args[i]);
  }
  if (given.revision !== undefined && !/^(?:[0-9a-f]{40}|[0-9a-f]{64})$/.test(given.revision)) return { error: '--revision must be a full lowercase hexadecimal commit id (40 or 64 characters)' };
  if (given.artifact !== undefined && !/^sha256:[0-9a-f]{64}$/.test(given.artifact)) return { error: '--artifact must be sha256: followed by 64 lowercase hexadecimal characters' };
  if (given.artifact !== undefined && given.revision === undefined) return { error: '--artifact needs --revision' };
  return { rest, subject: given.revision === undefined ? undefined : { revision: given.revision, ...(given.artifact === undefined ? {} : { artifact: given.artifact }) } };
}

async function main(args) {
  let subject;
  if (args[0] === 'verify' && args.some((a) => a === '--revision' || a === '--artifact')) {
    const taken = takeSubject(args.slice(1));
    if (taken.error) return usageError(taken.error);
    args = ['verify', ...taken.rest];
    subject = taken.subject;
  }
  const [command, testFile] = args;
  // Only a help-looking command loads SHARES, which then decides: `init` and `run` need nothing else.
  if (args.some((a) => ['help', '--help', '-h'].includes(a)) && (await loadShares()).isHelpRequest(args)) {
    process.stdout.write((await loadShares()).helpText(HELP_SPEC));
    return 0;
  }
  if (command === 'init' && args.length === 1) {
    const deployment = resolve('.kaal', 'kaal-tests');
    installFile(new URL('../SKILL.md', import.meta.url), resolve(deployment, 'SKILL.md'));
    installFile(new URL(import.meta.url), resolve(deployment, 'scripts', 'kaal-tests.mjs'));
    installShares(deployment);
    return 0;
  }
  if (command === 'run' && args.length === 2 && testFile) {
    const file = resolve(testFile);
    if (!statSync(file).isFile()) throw new Error(`Expected one test file: ${testFile}`);
    if (!['.js', '.mjs', '.cjs', '.ts', '.mts', '.cts'].includes(extname(file))) {
      console.log(`UNKNOWN: ${testFile} has nothing executable`);
      return 3;
    }
    const result = spawnSync(process.execPath, ['--test', file], { stdio: 'inherit' });
    if (result.error) throw result.error;
    if (result.signal) throw new Error(`Test stopped by ${result.signal}`);
    return result.status;
  }
  if (command === 'check-test-cases' && args.length === 2 && testFile) {
    const dir = resolve(testFile);
    if (!statSync(dir).isDirectory()) throw new Error(`Expected one package directory: ${testFile}`);
    console.log(JSON.stringify(checkTestCases(dir), null, 2));
    return 0;
  }
  if (command === 'verify' && args.length === 2 && testFile && existsSync(testFile) && statSync(testFile).isDirectory()) {
    const report = verifyPackage(testFile);
    if (subject) report.subject = subject;
    console.log(JSON.stringify(report, null, 2));
    return exitFor(report);
  }
  if (command === 'observe' || command === 'verify') {
    const report = observe(args.slice(1));
    if (report) {
      if (subject) report.subject = subject;
      console.log(JSON.stringify(report, null, 2));
      return command === 'verify' ? exitFor(report) : 0;
    }
  }
  if (command === 'verify') return usageError('usage: kaal-tests verify <guid> [<package-dir>] | verify <package-dir> | verify --record <file>');
  console.error('Usage: kaal-tests init | kaal-tests run <test-file> | kaal-tests check-test-cases <package-dir> | kaal-tests verify <package-dir> | kaal-tests observe <guid> [<package-dir>] | kaal-tests observe --record <file>');
  return 2;
}

try {
  process.exitCode = await main(process.argv.slice(2));
} catch (error) {
  console.error(`kaal-tests: ${error.message}`);
  process.exitCode = process.argv[2] === 'verify' ? 3 : 2;
}
