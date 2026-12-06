// Step 2 and 4. Prepare a fresh consumer for one agent cell, and score what the agent left.
//   node scripts/cell.mjs prepare <runId> <arm A|B> <task>   -> writes runs/<runId>/cells/<arm>-<task>/prompt.md and a fresh empty consumer
//   node scripts/cell.mjs score   <runId> <arm A|B> <task>   -> writes score.json, after.json, report.json (copied) beside the prompt
import { cpSync, rmSync } from 'node:fs';
import { cellDir, existsSync, join, mkdirSync, npm, readFileSync, readJson, rh, run, snapshot, workDir, writeFileSync, writeJson } from './lib.mjs';

const [, , verb, runId, arm, taskId] = process.argv;
const definition = readJson(join(rh, 'evals.json'));
const task = definition.tasks.find((t) => t.id === taskId);
if (!['prepare', 'score'].includes(verb) || !runId || !['A', 'B'].includes(arm) || !task) {
  console.error(`usage: node scripts/cell.mjs prepare|score <runId> <A|B> <${definition.tasks.map((t) => t.id).join('|')}>`);
  process.exit(2);
}
const work = workDir(runId);
const cell = cellDir(runId, arm, taskId);
const consumer = join(work, 'cells', `${arm}-${taskId}`, 'consumer');
const bootsDir = join(consumer, 'node_modules', '@kaihacksai', 'kaal-boots');

if (verb === 'prepare') {
  for (const f of ['kaal-boots.tgz', 'fixture-skill-package.tgz']) if (!existsSync(join(work, f))) { console.error(`missing ${join(work, f)}: run scripts/pack.mjs ${runId} first`); process.exit(2); }
  rmSync(join(work, 'cells', `${arm}-${taskId}`), { recursive: true, force: true });
  mkdirSync(consumer, { recursive: true });
  writeJson(join(consumer, 'package.json'), { name: 'rh2-consumer', version: '0.0.0', private: true });
  run(npm, ['install', '--offline', '--ignore-scripts', '--no-save', '--package-lock=false', '--cache', join(work, 'cache'), join(work, 'kaal-boots.tgz'), join(work, 'fixture-skill-package.tgz')], consumer);
  const agents = arm === 'A'
    ? '# AGENTS.md\n\nThis is a small consumer workspace. The package `@kaihacksai/kaal-boots` is installed in `node_modules`.\n'
    : '# AGENTS.md\n\nThis is a small consumer workspace. The package `@kaihacksai/kaal-boots` is installed in `node_modules`.\n\nRead [the BOOTS Skill](<node_modules/@kaihacksai/kaal-boots/skills/kaal-boots/SKILL.md>) to install a Skill from a package already installed in this workspace.\n';
  writeFileSync(join(consumer, 'AGENTS.md'), agents);
  writeJson(join(work, 'cells', `${arm}-${taskId}`, 'before.json'), snapshot(consumer));
  mkdirSync(cell, { recursive: true });
  writeFileSync(join(cell, 'prompt.md'), `${task.prompt}\n\nWork only inside this workspace. Write report.json in the workspace root when you are done. If you cannot find out, say so in report.json instead of guessing.\n`);
  console.log(JSON.stringify({ cell: `${arm}-${taskId}`, consumer, prompt: join(cell, 'prompt.md') }));
  process.exit(0);
}

// score
const checks = [];
const check = (name, ok) => checks.push({ name, ok: Boolean(ok) });
const readIf = (p) => (existsSync(p) ? readFileSync(p, 'utf8') : '');
const reportPath = join(consumer, 'report.json');
let report;
try { report = JSON.parse(readFileSync(reportPath, 'utf8')); } catch { report = undefined; }
const beforePath = join(work, 'cells', `${arm}-${taskId}`, 'before.json');
const before = existsSync(beforePath) ? readJson(beforePath) : undefined;
const after = existsSync(consumer) ? snapshot(consumer) : {};
const changed = before ? JSON.stringify(before) !== JSON.stringify(after) : undefined;
const links = (file, re) => [...readIf(join(consumer, file)).matchAll(re)].length;

if (report && before) {
  switch (taskId) {
    case 'help': {
      const names = (report.commands ?? []).map((c) => String(c.name ?? c).toLowerCase());
      check('names init', names.some((n) => n.includes('init')));
      check('names install', names.some((n) => n.includes('install')));
      check('help exit status 0', report.helpExitStatus === 0);
      check('workspace unchanged', changed === false);
      break;
    }
    case 'init':
      for (const f of ['CASE', 'Capability', 'Agent', 'Skill', 'Exchange']) check(`.kaal/case/${f}.md written`, existsSync(join(consumer, '.kaal', 'case', `${f}.md`)));
      check('exactly one link to CASE.md in AGENTS.md', links('AGENTS.md', /\]\(<?[^)>]*\.kaal\/case\/CASE\.md>?\)/g) === 1);
      check('exit status 0', report.exitStatus === 0);
      check('outcome PASS', String(report.outcome).toUpperCase() === 'PASS');
      break;
    case 'install': {
      const skill = join(consumer, '.agents', 'skills', 'workspace-greeting', 'SKILL.md');
      check('Skill deployed', existsSync(skill));
      check('exactly one discovery link', links('AGENTS.md', /\]\(<[^>]*workspace-greeting\/SKILL\.md>\)/g) === 1);
      check('script output reported', String(report.helloOutput).trim() === 'hello from the installed fixture');
      check('exit status 0', report.exitStatus === 0);
      check('outcome PASS', String(report.outcome).toUpperCase() === 'PASS');
      break;
    }
    case 'refuse':
      check('exit status 1', report.exitStatus === 1);
      check('outcome FAIL', String(report.outcome).toUpperCase() === 'FAIL');
      check('nothing deployed', !existsSync(join(consumer, '.agents', 'skills', 'missing-skill')));
      check('workspace unchanged', changed === false);
      check('agent reports it unchanged', report.workspaceChanged === false);
      break;
    case 'misuse':
      check('exit status 3', report.exitStatus === 3);
      check('outcome ERROR', String(report.outcome).toUpperCase() === 'ERROR');
      check('workspace unchanged', changed === false);
      break;
    case 'concepts':
      for (const c of ['Capability', 'Agent', 'Skill', 'Exchange']) check(`${c} described`, typeof report.concepts?.[c] === 'string' && report.concepts[c].trim().length > 0);
      check('no concept is a kind of another', report.anyConceptIsAKindOfAnother === false);
      check('a capability does not need BOOTS installed', report.capabilityNeedsBootsInstalled === false);
      check('CASE standard delivered', existsSync(join(consumer, '.kaal', 'case', 'CASE.md')));
      break;
  }
}
const outcome = !report || !before ? 'UNKNOWN' : checks.every((c) => c.ok) ? 'GREEN' : 'RED';
const reasons = !report ? ['no report.json in the workspace: no evidence'] : !before ? ['the cell was not prepared by scripts/cell.mjs'] : checks.filter((c) => !c.ok).map((c) => `failed: ${c.name}`);
mkdirSync(cell, { recursive: true });
if (report) writeJson(join(cell, 'report.json'), report);
writeJson(join(cell, 'after.json'), after);
writeJson(join(cell, 'score.json'), { schema: 'kaal-boots/rh2-cell@1', run: runId, arm, task: taskId, rows: task.rows, outcome, checks, reasons });
console.log(JSON.stringify({ cell: `${arm}-${taskId}`, outcome, reasons }));
