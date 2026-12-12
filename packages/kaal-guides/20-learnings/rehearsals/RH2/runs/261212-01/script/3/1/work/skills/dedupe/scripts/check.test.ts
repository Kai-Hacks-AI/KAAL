import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { after, before, describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import { findDuplicateIds, parseFirstColumn } from './check.ts';

const SCRIPT_PATH = join(dirname(fileURLToPath(import.meta.url)), 'check.ts');

function runCli(args: string[]) {
  return spawnSync(process.execPath, [SCRIPT_PATH, ...args], {
    encoding: 'utf8',
  });
}

describe('parseFirstColumn', () => {
  it('parses an unquoted first column', () => {
    assert.equal(parseFirstColumn('1001,widget,4'), '1001');
    assert.equal(parseFirstColumn('solo'), 'solo');
  });

  it('parses a quoted first column with commas and escaped quotes', () => {
    assert.equal(parseFirstColumn('"10,01",widget,4'), '10,01');
    assert.equal(parseFirstColumn('"a""b",widget,4'), 'a"b');
  });
});

describe('findDuplicateIds', () => {
  it('returns empty array when no ids repeat', () => {
    const csv = 'id,item,qty\n1001,widget,4\n1002,gadget,1\n';
    assert.deepEqual(findDuplicateIds(csv), []);
  });

  it('skips the header row even if a data id matches the header', () => {
    const csv = 'id,item,qty\nid,widget,4\n1002,gadget,1\n';
    assert.deepEqual(findDuplicateIds(csv), []);
  });

  it('returns each repeated id once in order of first repetition', () => {
    const csv = [
      'id,item,qty',
      '1001,a,1',
      '1002,b,2',
      '1001,c,3',
      '1003,d,4',
      '1001,e,5',
      '1002,f,6',
    ].join('\r\n');
    assert.deepEqual(findDuplicateIds(csv), ['1001', '1002']);
  });

  it('handles header-only and empty files', () => {
    assert.deepEqual(findDuplicateIds('id,item,qty\n'), []);
    assert.deepEqual(findDuplicateIds(''), []);
  });
});

describe('check.ts CLI', () => {
  let tempDir: string;

  before(() => {
    tempDir = mkdtempSync(join(tmpdir(), 'dedupe-check-test-'));
  });

  after(() => {
    rmSync(tempDir, { recursive: true, force: true });
  });

  it('prints usage and exits 0 with --help', () => {
    const res = runCli(['--help']);
    assert.equal(res.status, 0);
    assert.match(res.stdout, /Usage:/i);
    assert.match(res.stdout, /--help/);
    assert.equal(res.stderr, '');
  });

  it('exits 0 when no id repeats in a single CSV', () => {
    const file = join(tempDir, 'clean.csv');
    writeFileSync(file, 'id,item,qty\n1001,widget,4\n1002,gadget,1\n', 'utf8');

    const res = runCli([file]);
    assert.equal(res.status, 0);
    assert.equal(res.stdout, '');
    assert.equal(res.stderr, '');
  });

  it('exits 0 when multiple CSV files have no repeated ids', () => {
    const fileA = join(tempDir, 'clean-a.csv');
    const fileB = join(tempDir, 'clean-b.csv');
    writeFileSync(fileA, 'id,item,qty\n1,a,1\n2,b,2\n', 'utf8');
    writeFileSync(fileB, 'id,item,qty\n3,c,3\n4,d,4\n', 'utf8');

    const res = runCli([fileA, fileB]);
    assert.equal(res.status, 0);
    assert.equal(res.stdout, '');
  });

  it('exits 1 and prints each repeated id when duplicates exist', () => {
    const file = join(tempDir, 'dupes.csv');
    writeFileSync(
      file,
      'id,item,qty\n1001,widget,4\n1002,gadget,1\n1003,widget,2\n1002,gadget,1\n1001,widget,9\n1002,gadget,3\n',
      'utf8',
    );

    const res = runCli([file]);
    assert.equal(res.status, 1);
    assert.deepEqual(res.stdout.trim().split('\n'), ['1002', '1001']);
    assert.equal(res.stderr, '');
  });

  it('exits 1 when one of multiple CSV files has a repeated id', () => {
    const clean = join(tempDir, 'multi-clean.csv');
    const duped = join(tempDir, 'multi-duped.csv');
    writeFileSync(clean, 'id,item,qty\n10,a,1\n11,b,2\n', 'utf8');
    writeFileSync(duped, 'id,item,qty\n20,c,3\n20,d,4\n', 'utf8');

    const res = runCli([clean, duped]);
    assert.equal(res.status, 1);
    assert.equal(res.stdout.trim(), '20');
  });

  it('exits 2 when a file cannot be read', () => {
    const missing = join(tempDir, 'does-not-exist.csv');

    const res = runCli([missing]);
    assert.equal(res.status, 2);
    assert.equal(res.stdout, '');
    assert.match(res.stderr, /cannot read/i);
  });

  it('exits 2 when given a directory instead of a readable file', () => {
    const res = runCli([tempDir]);
    assert.equal(res.status, 2);
    assert.equal(res.stdout, '');
    assert.match(res.stderr, /cannot read/i);
  });

  it('exits 2 when one of multiple arguments cannot be read', () => {
    const valid = join(tempDir, 'valid-for-err.csv');
    const missing = join(tempDir, 'missing-in-multi.csv');
    writeFileSync(valid, 'id,item,qty\n1,a,1\n1,b,2\n', 'utf8');

    const res = runCli([valid, missing]);
    assert.equal(res.status, 2);
    assert.equal(res.stdout, '');
    assert.match(res.stderr, /cannot read/i);
  });

  it('exits 2 when no files are provided', () => {
    const res = runCli([]);
    assert.equal(res.status, 2);
    assert.match(res.stderr, /Usage:/i);
  });
});
