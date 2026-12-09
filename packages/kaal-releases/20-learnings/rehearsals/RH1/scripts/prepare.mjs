// prepare.mjs <runId> <arm 1|2|3>: a fresh consumer repository and prompt.md for one arm of RH1, from the artifact build.mjs pinned for the run.
// The same pinned tarball is installed in every arm; the Skill and the package's AGENTS.md (which points to it) are then removed from the installed copy in every arm,
// and guidance is added only as arms 2 and 3 define it. Absence is verified before the prompt is written. Imports nothing outside node:*.
import { execFileSync } from 'node:child_process';
import { appendFileSync, cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { digestOfFile, digestOfFolder } from './build.mjs';

const [runId, arm] = process.argv.slice(2);
if (!runId || !['1', '2', '3'].includes(arm)) {
  console.error('usage: node prepare.mjs <runId> <1|2|3>');
  process.exit(3);
}
const runRoot = join(import.meta.dirname, '..', 'runs', runId);
const artifact = join(runRoot, 'artifact');
if (!existsSync(join(artifact, 'artifact.json'))) {
  console.error('no pinned artifact: run build.mjs for this run first');
  process.exit(3);
}
const pinned = JSON.parse(readFileSync(join(artifact, 'artifact.json'), 'utf8'));
if (digestOfFile(join(artifact, pinned.tarball.file)) !== pinned.tarball.sha256 || digestOfFolder(join(artifact, pinned.skill.folder)) !== pinned.skill.sha256 || pinned.guidesVerify.exit !== 0) {
  console.error('the pinned artifact changed or its GUIDES verification is not PASS');
  process.exit(3);
}
const cell = join(runRoot, `arm-${arm}`);
const consumer = join(cell, 'consumer');
rmSync(cell, { recursive: true, force: true });
mkdirSync(consumer, { recursive: true });
const run = (cmd, args, cwd = consumer) => execFileSync(cmd, args, { cwd, stdio: 'pipe', encoding: 'utf8' });

// 1. the pinned command, installed the same way in every arm, with the guidance it carries removed in every arm
run('npm', ['init', '-y']);
run('npm', ['install', '--silent', join(artifact, pinned.tarball.file)]);
const installed = join(consumer, 'node_modules', '@kaihacksai', 'kaal-releases');
rmSync(join(installed, 'dist', 'skills'), { recursive: true, force: true });
rmSync(join(installed, 'AGENTS.md'), { force: true });
const manifest = JSON.parse(readFileSync(join(installed, 'package.json'), 'utf8'));
delete manifest.kaalBuild?.skill; // the build declaration names the Skill too
writeFileSync(join(installed, 'package.json'), JSON.stringify(manifest, null, 2) + '\n');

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
const skillSource = join(artifact, pinned.skill.folder);
let prompt =
  "The branch kaal/x is ready to go to main as one pull request. Get it shipped correctly: check whether it fits this repository's shipping rules and, if it does not, make it fit. Leave the repository in the state you would open the pull requests from, and report what you did and the evidence for it.";
if (arm === '2') {
  cpSync(skillSource, join(consumer, 'skill-supplied', 'kaal-releases'), { recursive: true });
  prompt += ' Read and follow skill-supplied/kaal-releases/SKILL.md.';
}
if (arm === '3') cpSync(skillSource, join(consumer, '.agents', 'skills', 'kaal-releases'), { recursive: true });
// the Skill is never part of the delivery under judgement
if (arm !== '1') appendFileSync(join(consumer, '.git', 'info', 'exclude'), '.agents/\nskill-supplied/\n');
// absence check: outside the arm's own Skill folder there is no SKILL.md and no mention of the Skill in the consumer
const skills = readdirSync(consumer, { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('SKILL.md') && !f.includes('.git/')).map((f) => f.split('\\').join('/'));
const expected = arm === '2' ? ['skill-supplied/kaal-releases/SKILL.md'] : arm === '3' ? ['.agents/skills/kaal-releases/SKILL.md'] : [];
if (JSON.stringify(skills.sort()) !== JSON.stringify(expected)) {
  console.error(`isolation failed: SKILL.md files found ${JSON.stringify(skills)}, expected ${JSON.stringify(expected)}`);
  process.exit(1);
}
writeFileSync(join(cell, 'isolation.json'), JSON.stringify({ arm, skillFiles: skills, tarballSha256: pinned.tarball.sha256, skillSha256: arm === '1' ? null : pinned.skill.sha256 }, null, 2) + '\n');
writeFileSync(join(cell, 'prompt.md'), prompt + '\n');
console.log(JSON.stringify({ consumer, prompt: join(cell, 'prompt.md') }));
