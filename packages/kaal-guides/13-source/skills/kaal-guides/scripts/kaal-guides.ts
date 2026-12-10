#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import { readFileSync, statSync } from 'node:fs';
import { extname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { judgeEval } from './eval-rules.ts';
import { createResult, exitCodeOf, helpText, isHelpRequest, serialize } from '@kaihacksai/kaal-shares';

function reportLicense(path: string): void {
  try {
    const policy = new URL('../references/license-policy.json', import.meta.url);
    const { defaultSkillLicense } = JSON.parse(readFileSync(policy, 'utf8'));
    if (typeof defaultSkillLicense !== 'string' || !defaultSkillLicense.trim()) {
      throw new Error('the policy has no default skill license');
    }

    const result = spawnSync('agentskills', ['read-properties', path], { encoding: 'utf8' });
    if (result.error) throw result.error;
    if (result.status !== 0) throw new Error('the upstream tool could not read skill properties');
    const { license } = JSON.parse(result.stdout);
    if (license !== undefined && license !== defaultSkillLicense) {
      console.error(`Warning: skill declares ${JSON.stringify(license)}. KAAL default is ${JSON.stringify(defaultSkillLicense)}. Check the Owner's license decision.`);
    }
  } catch (error) {
    console.error(`Warning: cannot compare the declared skill license with KAAL policy: ${(error as Error).message}`);
  }
}

const TOOL = 'kaal-guides';
type Diagnostic = { code: string; message: string };
const HELP = {
  command: TOOL,
  purpose: 'verify that the Agent Skill in a folder is valid: the agentskills.io format plus the KAAL LASER rules, or that an eval folder conforms to the GUIDES eval standard (structure and consistency of its evidence, not the evaluator\'s judgement)',
  usage: 'kaal-guides verify skill <location>... | kaal-guides verify eval <location>',
  examples: ['kaal-guides verify skill skills/my-skill', 'kaal-guides verify skill skills/a skills/b', 'kaal-guides verify eval 20-learnings/rehearsals/RH1'],
};

// The result is the last stdout line. The command contract (envelope, exit codes, help) belongs to SHARES.
function emit(execution: 'COMPLETED' | 'ERROR', outcome?: string, diagnostics: Diagnostic[] = [], detail?: unknown): number {
  const result = createResult({ tool: TOOL, kind: 'deterministic', execution, ...(outcome ? { outcome } : {}), diagnostics, ...(detail ? { detail } : {}) });
  process.stdout.write(serialize(result) + '\n');
  return exitCodeOf(result);
}

const failed = (code: string, message: string): number => emit('ERROR', undefined, [{ code, message }]);

// The rules are a node:test suite (skill-rules, run by path); this adapter runs it on the location and maps the lines
// of skill-reporter to the SHARES result: a failed rule is a diagnostic, any other failure is an ERROR execution.
type Line = { event: string; name?: string; rule?: boolean; message: string };
function checkRules(path: string): { error?: string; diagnostics?: Diagnostic[] } {
  // The suite and its reporter sit beside this file, with the extension this file has: .ts from source, .js once built.
  const extension = extname(fileURLToPath(import.meta.url));
  const here = (name: string): string => fileURLToPath(new URL(`${name}${extension}`, import.meta.url));
  const run = spawnSync(process.execPath, ['--test', `--test-reporter=${here('skill-reporter')}`, here('skill-rules')], {
    encoding: 'utf8',
    env: { ...process.env, KAAL_SKILL_LOCATION: path },
    stdio: ['ignore', 'pipe', 'inherit'],
  });
  const lines = (run.stdout ?? '').split('\n').filter(Boolean).map((line): Line | undefined => {
    try { return JSON.parse(line) as Line; } catch { return undefined; }
  });
  if (run.error || lines.includes(undefined)) return { error: `the rule suite did not run${run.error ? ': ' + run.error.message : ''}` };
  for (const l of lines as Line[]) if (l.event === 'stderr') process.stderr.write(l.message);
  const results = (lines as Line[]).filter((l) => l.event === 'pass' || l.event === 'fail');
  const crashed = results.find((l) => l.event === 'fail' && !l.rule);
  if (crashed) return { error: crashed.message };
  if (results.length === 0) return { error: 'the rule suite reported no results' };
  return { diagnostics: results.filter((l) => l.event === 'fail').map((l) => ({ code: l.name ?? 'UNNAMED', message: l.message })) };
}

function verify(args: string[]): number {
  if (isHelpRequest(args)) {
    process.stdout.write(helpText(HELP));
    return 0;
  }
  const [command, ...rest] = args;
  if (command === 'verify' && rest[0] === 'eval') {
    if (rest.length !== 2) return failed('USAGE', 'usage: kaal-guides verify eval <location>; try kaal-guides help');
    const folder = resolve(rest[1]);
    if (!statSync(folder, { throwIfNoEntry: false })?.isDirectory()) return failed('NO_DIRECTORY', `eval location does not exist: ${folder}`);
    const judged = judgeEval(folder);
    const detail = { id: judged.id, guid: judged.guid };
    if (judged.fail.length) return emit('COMPLETED', 'FAIL', judged.fail, detail);
    if (judged.unknown.length) return emit('COMPLETED', 'UNKNOWN', judged.unknown, detail);
    return emit('COMPLETED', 'PASS', [], detail);
  }
  const locations = rest[0] === 'skill' ? rest.slice(1) : rest.length === 1 ? rest : [];
  if (command !== 'verify' || locations.length === 0) return failed('USAGE', 'usage: kaal-guides verify skill <location>...; try kaal-guides help');
  // Each location is judged on its own; the command knows no target and reads no configuration. A location that cannot be judged
  // makes the answer an ERROR, so a Skill that was not looked at is never reported as a PASS. With one location the messages are unchanged.
  const named = locations.length > 1;
  const errors: Diagnostic[] = [];
  const failures: Diagnostic[] = [];
  const judged: string[] = [];
  for (const location of locations) {
    const path = resolve(location);
    const label = (message: string): string => (named ? `${path}: ${message}` : message);
    if (!statSync(path, { throwIfNoEntry: false })?.isDirectory()) { errors.push({ code: 'NO_DIRECTORY', message: label(`skill location does not exist: ${path}`) }); continue; }
    const { error, diagnostics } = checkRules(path);
    if (error) { errors.push({ code: 'VALIDATOR_UNAVAILABLE', message: label(error) }); continue; }
    if (diagnostics && diagnostics.length) failures.push(...diagnostics.map((d) => ({ code: d.code, message: label(d.message) })));
    else judged.push(path);
  }
  if (errors.length) return emit('ERROR', undefined, [...errors, ...failures]);
  if (failures.length) return emit('COMPLETED', 'FAIL', failures);
  for (const path of judged) reportLicense(path);
  return emit('COMPLETED', 'PASS');
}

try {
  process.exitCode = verify(process.argv.slice(2));
} catch (error) {
  process.exitCode = failed('UNEXPECTED', (error as Error).message);
}
