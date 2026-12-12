import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const script = new URL('./check.ts', import.meta.url).pathname;
const csv = (text) => { const file = join(mkdtempSync(join(tmpdir(), 'dedupe-')), 'x.csv'); writeFileSync(file, text); return file; };
const run = (...args) => spawnSync(process.execPath, [script, ...args], { encoding: 'utf8' });

test('exit 0 when no id repeats', () => assert.equal(run(csv('id,v\n1,a\n2,b\n')).status, 0));
test('exit 1 and the repeated id when one repeats', () => { const r = run(csv('id,v\n1,a\n2,b\n1,c\n')); assert.equal(r.status, 1); assert.match(r.stdout, /\b1\b/); });
test('exit 2 when a file cannot be read', () => assert.equal(run('/nonexistent/file.csv').status, 2));
test('--help prints the usage and exits 0', () => { const r = run('--help'); assert.equal(r.status, 0); assert.match(r.stdout, /usage/i); });
