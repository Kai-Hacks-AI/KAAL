#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { isAbsolute, relative, resolve } from 'node:path';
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

// LASER rules (GUIDES owns them on top of agentskills.io). Each violation is one diagnostic. Only the given folder is judged.
function laserDiagnostics(root) {
  const found = [];
  const evals = resolve(root, 'evals');
  if (statSync(evals, { throwIfNoEntry: false })?.isDirectory()) {
    const extra = readdirSync(evals).filter((name) => name !== 'evals.json' && name !== 'files');
    if (extra.length) found.push({ code: 'EVALS_LAYOUT', message: `evals/ holds only evals.json and files/ (definitions ship, results do not); found: ${extra.join(', ')}` });
    let parsed;
    try {
      parsed = JSON.parse(readFileSync(resolve(evals, 'evals.json'), 'utf8'));
    } catch (error) {
      found.push({ code: 'EVALS_INVALID', message: `evals/evals.json cannot be read as JSON: ${error.message}` });
    }
    if (parsed !== undefined) {
      const list = parsed?.evals;
      if (!Array.isArray(list) || list.length === 0 || list.some((e) => typeof e?.prompt !== 'string' || !e.prompt.trim())) {
        found.push({ code: 'EVALS_INVALID', message: 'evals/evals.json needs a non-empty "evals" array, each with a "prompt"' });
      } else {
        for (const e of list) {
          for (const file of Array.isArray(e.files) ? e.files : []) {
            if (typeof file !== 'string' || !existsSync(resolve(root, file))) found.push({ code: 'EVAL_FILE_MISSING', message: `eval ${e.id ?? '?'} names a file that does not exist: ${file}` });
          }
        }
      }
    }
  }
  const body = readFileSync(resolve(root, 'SKILL.md'), 'utf8').replace(/^(```|~~~)[\s\S]*?^\1/gm, '');
  for (const match of body.matchAll(/\]\(\s*<?([^)\s>]+)>?(?:\s+"[^"]*")?\s*\)/g)) {
    const target = match[1].split('#')[0].split('?')[0];
    if (!target || /^[a-z][a-z0-9+.-]*:/i.test(target) || target.startsWith('//')) continue;
    const path = resolve(root, target);
    const rel = relative(root, path);
    if (isAbsolute(target) || rel.startsWith('..') || isAbsolute(rel)) found.push({ code: 'LINK_ESCAPES', message: `link leaves the Skill folder: ${match[1]}` });
    else if (!existsSync(path)) found.push({ code: 'LINK_BROKEN', message: `link target does not exist: ${match[1]}` });
  }
  return found;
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
  const run = spawnSync('agentskills', ['validate', path], { stdio: ['ignore', 'inherit', 'inherit'] });
  if (run.status !== 0 && run.status !== 1) return failed('VALIDATOR_UNAVAILABLE', `the upstream validator did not return a conformance result${run.error ? ': ' + run.error.message : ''}`);
  const diagnostics = run.status === 1 ? [{ code: 'NOT_CONFORMING', message: 'the upstream validator found the skill non-conforming' }] : [];
  if (existsSync(resolve(path, 'SKILL.md'))) diagnostics.push(...laserDiagnostics(path));
  if (diagnostics.length) return emit('COMPLETED', 'FAIL', diagnostics);
  reportLicense(path);
  return emit('COMPLETED', 'PASS');
}

try {
  process.exitCode = verify(process.argv.slice(2));
} catch (error) {
  process.exitCode = failed('UNEXPECTED', error.message);
}
