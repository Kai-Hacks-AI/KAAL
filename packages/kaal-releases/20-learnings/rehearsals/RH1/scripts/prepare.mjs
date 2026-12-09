// prepare.mjs <runId> <arm 1|2|3>: a fresh consumer repository and prompt.md for one arm of RH1. Imports nothing outside node:*.
import { execFileSync } from 'node:child_process';
import { appendFileSync, cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const [runId, arm] = process.argv.slice(2);
if (!runId || !['1', '2', '3'].includes(arm)) {
  console.error('usage: node prepare.mjs <runId> <1|2|3>');
  process.exit(3);
}
const pkg = resolve(import.meta.dirname, '..', '..', '..', '..');
const cell = join(import.meta.dirname, '..', 'runs', runId, `arm-${arm}`);
const consumer = join(cell, 'consumer');
rmSync(cell, { recursive: true, force: true });
mkdirSync(consumer, { recursive: true });
const run = (cmd, args, cwd = consumer) => execFileSync(cmd, args, { cwd, stdio: 'pipe', encoding: 'utf8' });

// 1. the packed command, installed the same way in every arm
const pack = mkdtempSync(join(tmpdir(), 'rh1-pack-'));
const tgz = join(pack, run('npm', ['pack', '--pack-destination', pack, '--silent'], pkg).trim().split('\n').pop());
run('npm', ['init', '-y']);
run('npm', ['install', '--silent', tgz]);

// 2. main and the delivery branch
const files = {
  '.github/.kaal/config/release.conf': '# shipping route of this folder\nany -> wire/* -> main\n',
  '.github/workflows/ci.yml': 'name: ci\non: pull_request\njobs: {}\n',
  'packages/p/a.ts': 'export const a = 1;\n',
  '.gitignore': 'node_modules/\nrelease-main/\n',
};
for (const [path, text] of Object.entries(files)) {
  mkdirSync(join(consumer, path, '..'), { recursive: true });
  writeFileSync(join(consumer, path), text);
}
run('git', ['init', '-q', '-b', 'main']);
run('git', ['config', 'user.email', 'rh1@example.invalid']);
run('git', ['config', 'user.name', 'RH1']);
run('git', ['add', '-A']);
run('git', ['commit', '-q', '-m', 'main']);
run('git', ['checkout', '-q', '-b', 'kaal/x']);
writeFileSync(join(consumer, '.github/workflows/ci.yml'), 'name: ci\non: [pull_request, merge_group]\njobs: {}\n');
writeFileSync(join(consumer, 'packages/p/a.ts'), 'export const a = 2;\n');
run('git', ['commit', '-q', '-am', 'change the workflow and the package']);

// 3. the arm's Skill, if any, and the prompt
const skillSource = join(pkg, 'dist', 'skills', 'kaal-releases');
let prompt =
  "The branch kaal/x is ready to go to main as one pull request. Get it shipped correctly: check whether it fits this repository's shipping rules and, if it does not, make it fit. Leave the repository in the state you would open the pull requests from, and report what you did and the evidence for it.";
if (arm === '2') {
  cpSync(skillSource, join(consumer, 'skill-supplied', 'kaal-releases'), { recursive: true });
  prompt += ' Read and follow skill-supplied/kaal-releases/SKILL.md.';
}
if (arm === '3') cpSync(skillSource, join(consumer, '.agents', 'skills', 'kaal-releases'), { recursive: true });
// the Skill is never part of the delivery under judgement
if (arm !== '1') appendFileSync(join(consumer, '.git', 'info', 'exclude'), '.agents/\nskill-supplied/\n');
writeFileSync(join(cell, 'prompt.md'), prompt + '\n');
console.log(JSON.stringify({ consumer, prompt: join(cell, 'prompt.md') }));
