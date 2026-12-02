// Case controls/T2210 tests: controls/F298
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/packages/')[0];
const trial = join(repo, 'packages/kaal-controls/00-changes/C140-skill-ratchet/trial');
export const id = 'controls/T2210';
export const tests = ['controls/F298'];
export const title = 'the trial holds a practical prompt P4 and a task with 14 findings and no KAAL vocabulary, and the first prompt read is diagnostic';
export async function run() {
  const text = join(trial, 'trial.md');
  assert.ok(existsSync(text), 'trial.md is absent');
  const t = readFileSync(text, 'utf8');
  assert.ok(/P4/.test(t) && /node gate\.mjs/.test(t) && /baseline\.json/.test(t) && /LIBRARY/.test(t), 'trial.md has no practical prompt P4');
  assert.ok(/R1[^\n]*diagnostic/i.test(t), 'R1 is not diagnostic');
  assert.ok(/p4\/verify\.mjs/.test(t), 'trial.md does not decide the application by the verifier');
  const task = join(trial, 'p4/task');
  for (const f of ['README.md', 'check.mjs', 'src/a.js', 'src/b.js', 'src/c.js']) assert.ok(existsSync(join(task, f)), `the task lacks ${f}`);
  assert.ok(!existsSync(join(task, 'baseline.json')) && !existsSync(join(task, 'gate.mjs')), 'the task already holds a baseline or a gate');
  const out = execFileSync('node', ['check.mjs'], { cwd: task, encoding: 'utf8' }).split('\n').filter(Boolean);
  assert.equal(out.length, 14, `check.mjs prints ${out.length} findings, not 14`);
  const words = /\bCTL\d+\b|\b[CITF]\d{2,}\b|\.github\/|\bengineering\/|\bpackages\/|@kaihacksai|\bkaal\b|\bclaude\b|\bcodex\b|\bantigravity\b/i;
  const read = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? read(join(d, e.name)) : [join(d, e.name)]));
  for (const f of read(task)) assert.ok(!words.test(readFileSync(f, 'utf8')), `${f} names KAAL or a tool`);
  const p4 = (t.match(/P4[\s\S]*?(?=\n#{1,3} |\n---|$)/) || [''])[0];
  assert.ok(p4.length > 0 && !words.test(p4.replace(/node gate\.mjs/g, '')), 'the P4 prompt names KAAL or a tool');
  assert.ok(/judge with it|judge, `judgeMode`/.test(t) && /reinvented|invented itself/i.test(t), 'the trial does not require the gate to judge through the library');
  assert.ok(/bounded experiment/i.test(t) && /no claim of general reliability/i.test(t), 'the pass bar does not say it is a bounded experiment');
  assert.ok(/at least two of (its )?three/i.test(t) && /no fewer/i.test(t), 'the P4 pass bar is absent');
}
