// Case engineering/T1975 tests: engineering/F265
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const repo = fileURLToPath(import.meta.url).split('/packages/')[0];
export const id = 'engineering/T1975';
export const tests = ['engineering/F265'];
export const title = 'the ci workflow source has a specific unique name and keeps its job names';
const nameOf = (text) => text.match(/^name:\s*(.+?)\s*$/m)?.[1]?.replace(/^['"]|['"]$/g, '');
export async function run() {
  const source = readFileSync(join(repo, 'packages/kaal-engineering/13-source/workflows/ci.yml'), 'utf8');
  const name = nameOf(source);
  assert.ok(name, 'the source has a top-level name');
  assert.notEqual(name, 'KAAL', 'the name is not the bare repository name');
  const others = readdirSync(join(repo, '.github/workflows')).filter((f) => f.endsWith('.yml') && f !== 'ci.yml')
    .map((f) => nameOf(readFileSync(join(repo, '.github/workflows', f), 'utf8')));
  assert.ok(!others.includes(name), `no other installed workflow is named ${name}`);
  const jobs = [...source.matchAll(/^ {4}name: (.+)$/gm)].map((m) => m[1]);
  assert.deepEqual(jobs, ['Hosting (${{ matrix.host }})', 'Acceptance (${{ matrix.host }})', '${{ matrix.check }}', 'Guard', 'Guard (${{ matrix.host }})'], 'the job names, which are the check contexts, are unchanged');
}
