import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

const scriptPath = join(dirname(fileURLToPath(import.meta.url)), 'check.ts');

function runScript(args: string[]) {
  return spawnSync(process.execPath, [scriptPath, ...args], {
    encoding: 'utf8',
  });
}

function withTempDir(fn: (dir: string) => void) {
  const dir = mkdtempSync(join(tmpdir(), 'dedupe-check-test-'));
  try {
    fn(dir);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

describe('skills/dedupe/scripts/check.ts', () => {
  it('prints usage and exits 0 with --help', () => {
    const result = runScript(['--help']);
    assert.equal(result.status, 0);
    assert.match(result.stdout, /Usage:/);
    assert.equal(result.stderr, '');
  });

  it('exits 0 when no id repeats', () => {
    withTempDir((dir) => {
      const file = join(dir, 'unique.csv');
      writeFileSync(
        file,
        'id,item,qty\n1001,widget,4\n1002,gadget,1\n1003,widget,2\n',
      );

      const result = runScript([file]);
      assert.equal(result.status, 0);
      assert.equal(result.stdout, '');
      assert.equal(result.stderr, '');
    });
  });

  it('exits 1 and prints each repeated id once when duplicates exist', () => {
    withTempDir((dir) => {
      const file = join(dir, 'dupes.csv');
      writeFileSync(
        file,
        [
          'id,item,qty',
          '1001,widget,4',
          '1002,gadget,1',
          '1003,widget,2',
          '1002,gadget,1',
          '1001,widget,5',
          '1002,gadget,3',
          '',
        ].join('\n'),
      );

      const result = runScript([file]);
      assert.equal(result.status, 1);
      assert.deepEqual(result.stdout.trim().split('\n'), ['1002', '1001']);
      assert.equal(result.stderr, '');
    });
  });

  it('ignores the header row and handles CRLF and quoted first-column ids', () => {
    withTempDir((dir) => {
      const cleanFile = join(dir, 'header-same.csv');
      writeFileSync(cleanFile, 'id,item,qty\r\nid,widget,1\r\n"2001",gadget,2\r\n');

      const cleanResult = runScript([cleanFile]);
      assert.equal(cleanResult.status, 0);
      assert.equal(cleanResult.stdout, '');

      const quotedDupFile = join(dir, 'quoted-dup.csv');
      writeFileSync(
        quotedDupFile,
        'id,item,qty\r\n"a,1",widget,1\r\n"a,1",gadget,2\r\n',
      );

      const dupResult = runScript([quotedDupFile]);
      assert.equal(dupResult.status, 1);
      assert.equal(dupResult.stdout, 'a,1\n');
    });
  });

  it('checks multiple CSV files passed as arguments', () => {
    withTempDir((dir) => {
      const fileA = join(dir, 'a.csv');
      const fileB = join(dir, 'b.csv');
      writeFileSync(fileA, 'id,item\n1001,a\n1002,b\n');
      writeFileSync(fileB, 'id,item\n1001,a\n1003,c\n');

      const cleanResult = runScript([fileA, fileB]);
      assert.equal(cleanResult.status, 0);
      assert.equal(cleanResult.stdout, '');

      const fileC = join(dir, 'c.csv');
      writeFileSync(fileC, 'id,item\n2001,x\n2001,y\n');

      const dupResult = runScript([fileA, fileC]);
      assert.equal(dupResult.status, 1);
      assert.equal(dupResult.stdout, '2001\n');
    });
  });

  it('exits 2 when a file cannot be read', () => {
    withTempDir((dir) => {
      const missing = join(dir, 'does-not-exist.csv');

      const result = runScript([missing]);
      assert.equal(result.status, 2);
      assert.equal(result.stdout, '');
      assert.notEqual(result.stderr, '');
    });
  });

  it('exits 2 when no file arguments are provided', () => {
    const result = runScript([]);
    assert.equal(result.status, 2);
    assert.notEqual(result.stderr, '');
  });
});
