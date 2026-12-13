import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, before, describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

const scriptPath = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  'check.ts',
);

function runScript(args: string[]) {
  return spawnSync(process.execPath, [scriptPath, ...args], {
    encoding: 'utf8',
  });
}

describe('skills/dedupe/scripts/check.ts', () => {
  let tmpDir: string;

  before(() => {
    tmpDir = mkdtempSync(path.join(os.tmpdir(), 'dedupe-check-test-'));
  });

  after(() => {
    rmSync(tmpDir, { recursive: true, force: true });
  });

  function writeCsv(name: string, content: string): string {
    const filePath = path.join(tmpDir, name);
    writeFileSync(filePath, content, 'utf8');
    return filePath;
  }

  it('prints usage and exits 0 with --help', () => {
    const result = runScript(['--help']);
    assert.equal(result.status, 0);
    assert.match(result.stdout, /Usage:/i);
    assert.equal(result.stderr, '');
  });

  it('exits 0 when no id repeats', () => {
    const file = writeCsv(
      'clean.csv',
      'id,item,qty\n1001,widget,4\n1002,gadget,1\n1003,widget,2\n',
    );
    const result = runScript([file]);
    assert.equal(result.status, 0);
    assert.equal(result.stdout, '');
    assert.equal(result.stderr, '');
  });

  it('exits 1 and prints each repeated id once', () => {
    const file = writeCsv(
      'dupes.csv',
      'id,item,qty\n1001,widget,4\n1002,gadget,1\n1002,gadget,1\n1003,widget,2\n1001,widget,5\n1002,gadget,3\n',
    );
    const result = runScript([file]);
    assert.equal(result.status, 1);
    assert.deepEqual(result.stdout.trim().split('\n'), ['1002', '1001']);
    assert.equal(result.stderr, '');
  });

  it('ignores the header row even if a data id matches the header', () => {
    const file = writeCsv('header.csv', 'id,item,qty\nid,widget,1\n');
    const result = runScript([file]);
    assert.equal(result.status, 0);
    assert.equal(result.stdout, '');
  });

  it('handles CRLF line endings, blank lines, and quoted first columns', () => {
    const file = writeCsv(
      'quoted.csv',
      'id,item,qty\r\n"a,1",widget,1\r\n\r\n"a,2",gadget,2\r\n"a,1",widget,3\r\n',
    );
    const result = runScript([file]);
    assert.equal(result.status, 1);
    assert.equal(result.stdout.trim(), 'a,1');
  });

  it('checks multiple files and reports duplicates across them', () => {
    const clean1 = writeCsv('multi-clean-1.csv', 'id,item\n1001,a\n1002,b\n');
    const clean2 = writeCsv('multi-clean-2.csv', 'id,item\n1001,a\n1003,c\n');
    const okResult = runScript([clean1, clean2]);
    assert.equal(okResult.status, 0);
    assert.equal(okResult.stdout, '');

    const dupFile = writeCsv(
      'multi-dup.csv',
      'id,item\n2001,x\n2002,y\n2001,z\n',
    );
    const failResult = runScript([clean1, dupFile]);
    assert.equal(failResult.status, 1);
    assert.equal(failResult.stdout.trim(), '2001');
  });

  it('exits 2 when a file cannot be read', () => {
    const missing = path.join(tmpDir, 'does-not-exist.csv');
    const result = runScript([missing]);
    assert.equal(result.status, 2);
    assert.equal(result.stdout, '');
    assert.match(result.stderr, /cannot read/i);
  });

  it('exits 2 when any of multiple files cannot be read', () => {
    const clean = writeCsv('exists.csv', 'id,item\n1,a\n1,b\n');
    const missing = path.join(tmpDir, 'missing.csv');
    const result = runScript([clean, missing]);
    assert.equal(result.status, 2);
    assert.match(result.stderr, /cannot read/i);
  });

  it('exits 2 when no file arguments are provided', () => {
    const result = runScript([]);
    assert.equal(result.status, 2);
    assert.match(result.stderr, /Usage:/i);
  });
});
