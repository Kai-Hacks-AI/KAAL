/*---
id: TC633
guid: 44dc9b2d-2796-42d2-a4d9-1f1700796fee
verifies: [10a3b099-0707-41a6-9edc-e99ec087469f]
---*/
// Change Test Case of CHG45: it dies with the Change. The two sources are read as files and the release source is judged by the real RELEASES command.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const repo = new URL('../../../../../', import.meta.url).pathname;
const dir = join(repo, 'engineering/.kaal/wiring/config');
const line = join(repo, 'engineering/.kaal/wiring/workflows/route-line.sh');
const read = (f: string) => (existsSync(join(dir, f)) ? readFileSync(join(dir, f), 'utf8') : '');
// The active entries of a conf: a comment (a whole line or the tail of a line) is never an entry.
const active = (text: string) => text.split('\n').map((l) => l.replace(/#.*$/, '').trim()).filter(Boolean);

test('GAP1: the release source holds the wire route and the sync route and the real command reads it', () => {
  const conf = read('release.github.conf');
  assert.ok(conf, 'release.github.conf exists');
  assert.deepEqual(active(conf), ['any -> wire/* -> main', 'main -> kaal/**'], 'exactly these active routes, nothing else');
  const root = mkdtempSync(join(tmpdir(), 'chg45-'));
  const pkg = join(repo, 'packages/kaal-releases');
  cpSync(pkg, join(root, 'packages/kaal-releases'), { recursive: true, filter: (s) => s !== join(pkg, 'dist') });
  mkdirSync(join(root, '.github/.kaal/config'), { recursive: true });
  writeFileSync(join(root, '.github/.kaal/config/release.conf'), conf);
  const ask = (from: string, into: string) => {
    writeFileSync(join(root, 'changed.txt'), '.github/workflows/a.yml\n');
    return spawnSync('bash', [line, root, from, into, join(root, 'changed.txt')], { encoding: 'utf8' }).stdout;
  };
  assert.match(ask('main', 'kaal/engineering/x'), /route: PASS/);
  assert.match(ask('feature/x', 'kaal/engineering/x'), /route: FAIL/);
});

test('GAP1: the changes source names the three types', () => {
  const conf = read('changes.github.conf');
  assert.ok(conf, 'changes.github.conf exists');
  const tokens = active(conf).flatMap((l) => l.split(/[=,\s]+/)).filter(Boolean);
  for (const t of ['standard:wire', 'standard:sync', 'emergency']) assert.ok(tokens.includes(t), 'an active entry names ' + t + ' (a comment does not count)');
  assert.deepEqual(tokens.filter((t) => /^(standard|emergency|normal)/.test(t)).sort(), ['emergency', 'standard:sync', 'standard:wire'], 'no other type is active');
});
