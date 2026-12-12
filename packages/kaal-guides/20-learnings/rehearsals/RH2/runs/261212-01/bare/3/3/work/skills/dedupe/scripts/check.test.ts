import { describe, it, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDir = dirname(fileURLToPath(import.meta.url));
const checkScript = join(scriptDir, 'check.ts');
const tempDir = mkdtempSync(join(tmpdir(), 'dedupe-check-test-'));

after(() => {
  rmSync(tempDir, { recursive: true, force: true });
});

function writeCsv(name: string, content: string): string {
  const filePath = join(tempDir, name);
  writeFileSync(filePath, content, 'utf8');
  return filePath;
}

function runCheck(args: string[]) {
  return spawnSync(process.execPath, [checkScript, ...args], {
    encoding: 'utf8',
  });
}

describe('skills/dedupe/scripts/check.ts', () => {
  it('exits 0 when no id repeats', () => {
    const file = writeCsv(
      'unique.csv',
      'id,item,qty\n1001,widget,4\n1002,gadget,1\n1003,widget,2\n',
    );
    const result = runCheck([file]);
    assert.equal(result.status, 0);
    assert.equal(result.stdout, '');
  });

  it('ignores the header row even if a data id matches the header', () => {
    const file = writeCsv('header-match.csv', 'id,item,qty\nid,widget,1\n');
    const result = runCheck([file]);
    assert.equal(result.status, 0);
    assert.equal(result.stdout, '');
  });

  it('exits 1 and prints each repeated id once', () => {
    const file = writeCsv(
      'dupes.csv',
      'id,item,qty\n1001,widget,4\n1002,gadget,1\n1003,widget,2\n1002,gadget,1\n1002,gadget,5\n1003,widget,9\n',
    );
    const result = runCheck([file]);
    assert.equal(result.status, 1);
    assert.deepEqual(result.stdout.trim().split('\n'), ['1002', '1003']);
  });

  it('handles CRLF line endings and quoted first-column ids', () => {
    const file = writeCsv(
      'quoted.csv',
      'id,item,qty\r\n"A,1",widget,1\r\n"A,2",gadget,2\r\n"A,1",widget,3\r\n',
    );
    const result = runCheck([file]);
    assert.equal(result.status, 1);
    assert.deepEqual(result.stdout.trim().split('\n'), ['A,1']);
  });

  it('checks multiple CSV files passed as arguments', () => {
    const clean = writeCsv('multi-clean.csv', 'id,item\n1,a\n2,b\n');
    const dirty = writeCsv('multi-dirty.csv', 'id,item\n10,x\n10,y\n');

    const okResult = runCheck([clean, clean]);
    assert.equal(okResult.status, 0);

    const dupResult = runCheck([clean, dirty]);
    assert.equal(dupResult.status, 1);
    assert.deepEqual(dupResult.stdout.trim().split('\n'), ['10']);
  });

  it('exits 2 when a file cannot be read', () => {
    const missing = join(tempDir, 'does-not-exist.csv');
    const result = runCheck([missing]);
    assert.equal(result.status, 2);
    assert.notEqual(result.stderr.trim(), '');
  });

  it('exits 2 when one of multiple files cannot be read', () => {
    const clean = writeCsv('readable.csv', 'id,item\n1,a\n');
    const missing = join(tempDir, 'missing.csv');
    const result = runCheck([clean, missing]);
    assert.equal(result.status, 2);
    assert.notEqual(result.stderr.trim(), '');
  });

  it('prints usage and exits 0 with --help', () => {
    const result = runCheck(['--help']);
    assert.equal(result.status, 0);
    assert.match(result.stdout, /Usage:/i);
  });

  it('exits 2 when no files are provided', () => {
    const result = runCheck([]);
    assert.equal(result.status, 2);
    assert.notEqual(result.stderr.trim(), '');
  });
});
