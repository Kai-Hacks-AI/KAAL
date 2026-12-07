#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import { readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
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
  purpose: 'verify that an Agent Skill conforms to the agentskills.io format',
  usage: 'kaal-guides verify <skill-dir>',
  examples: ['kaal-guides verify skills/my-skill'],
};

// The result is the last stdout line. The command contract (envelope, exit codes, help) belongs to SHARES.
function emit(execution, outcome, diagnostics = []) {
  const result = createResult({ tool: TOOL, kind: 'deterministic', execution, ...(outcome ? { outcome } : {}), diagnostics });
  process.stdout.write(serialize(result) + '\n');
  return exitCodeOf(result);
}

const failed = (code, message) => emit('ERROR', undefined, [{ code, message }]);

function verify(args) {
  if (isHelpRequest(args)) {
    process.stdout.write(helpText(HELP));
    return 0;
  }
  const [command, directory] = args;
  if (command !== 'verify' || args.length !== 2 || !directory) return failed('USAGE', 'usage: kaal-guides verify <skill-dir>; try kaal-guides help');
  const path = resolve(directory);
  if (!statSync(path, { throwIfNoEntry: false })?.isDirectory()) return failed('NO_DIRECTORY', `skill directory does not exist: ${path}`);
  const run = spawnSync('agentskills', ['validate', path], { stdio: ['ignore', 'inherit', 'inherit'] });
  if (run.status === 0) {
    reportLicense(path);
    return emit('COMPLETED', 'PASS');
  }
  if (run.status === 1) return emit('COMPLETED', 'FAIL', [{ code: 'NOT_CONFORMING', message: 'the upstream validator found the skill non-conforming' }]);
  return failed('VALIDATOR_UNAVAILABLE', `the upstream validator did not return a conformance result${run.error ? ': ' + run.error.message : ''}`);
}

try {
  process.exitCode = verify(process.argv.slice(2));
} catch (error) {
  process.exitCode = failed('UNEXPECTED', error.message);
}
