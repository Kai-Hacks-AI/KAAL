#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import { readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createResult, exitCodeOf, helpText, isHelpRequest, serialize } from '@kaihacksai/kaal-shares';

function reportLicense(path) {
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
    console.error(`Warning: cannot compare the declared skill license with KAAL policy: ${error.message}`);
  }
}

const TOOL = 'kaal-guides';
const HELP = {
  command: TOOL,
  purpose: 'verify that the Agent Skill in a folder is valid: the agentskills.io format plus the KAAL LASER rules',
  usage: 'kaal-guides verify skill <location>',
  examples: ['kaal-guides verify skill skills/my-skill'],
};

// The result is the last stdout line. The command contract (envelope, exit codes, help) belongs to SHARES.
function emit(execution, outcome, diagnostics = []) {
  const result = createResult({ tool: TOOL, kind: 'deterministic', execution, ...(outcome ? { outcome } : {}), diagnostics });
  process.stdout.write(serialize(result) + '\n');
  return exitCodeOf(result);
}

const failed = (code, message) => emit('ERROR', undefined, [{ code, message }]);

// The rules are a node:test suite (skill-rules.test.mjs); this adapter runs it on the location and maps the lines
// of skill-reporter.mjs to the SHARES result: a failed rule is a diagnostic, any other failure is an ERROR execution.
function checkRules(path) {
  const here = (name) => fileURLToPath(new URL(name, import.meta.url));
  const run = spawnSync(process.execPath, ['--test', `--test-reporter=${here('skill-reporter.mjs')}`, here('skill-rules.test.mjs')], {
    encoding: 'utf8',
    env: { ...process.env, KAAL_SKILL_LOCATION: path },
    stdio: ['ignore', 'pipe', 'inherit'],
  });
  const lines = (run.stdout ?? '').split('\n').filter(Boolean).map((line) => {
    try { return JSON.parse(line); } catch { return undefined; }
  });
  if (run.error || lines.includes(undefined)) return { error: `the rule suite did not run${run.error ? ': ' + run.error.message : ''}` };
  for (const l of lines) if (l.event === 'stderr') process.stderr.write(l.message);
  const results = lines.filter((l) => l.event === 'pass' || l.event === 'fail');
  const crashed = results.find((l) => l.event === 'fail' && !l.rule);
  if (crashed) return { error: crashed.message };
  if (results.length === 0) return { error: 'the rule suite reported no results' };
  return { diagnostics: results.filter((l) => l.event === 'fail').map((l) => ({ code: l.name, message: l.message })) };
}

function verify(args) {
  if (isHelpRequest(args)) {
    process.stdout.write(helpText(HELP));
    return 0;
  }
  const [command, ...rest] = args;
  const directory = rest.length === 2 && rest[0] === 'skill' ? rest[1] : rest.length === 1 ? rest[0] : undefined;
  if (command !== 'verify' || !directory) return failed('USAGE', 'usage: kaal-guides verify skill <location>; try kaal-guides help');
  const path = resolve(directory);
  if (!statSync(path, { throwIfNoEntry: false })?.isDirectory()) return failed('NO_DIRECTORY', `skill location does not exist: ${path}`);
  const { error, diagnostics } = checkRules(path);
  if (error) return failed('VALIDATOR_UNAVAILABLE', error);
  if (diagnostics.length) return emit('COMPLETED', 'FAIL', diagnostics);
  reportLicense(path);
  return emit('COMPLETED', 'PASS');
}

try {
  process.exitCode = verify(process.argv.slice(2));
} catch (error) {
  process.exitCode = failed('UNEXPECTED', error.message);
}
