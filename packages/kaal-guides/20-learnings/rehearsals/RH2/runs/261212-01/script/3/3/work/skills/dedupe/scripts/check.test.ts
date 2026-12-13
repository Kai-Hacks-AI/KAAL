import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { after, before, describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

const SCRIPT_PATH = join(dirname(fileURLToPath(import.meta.url)), 'check.ts');

function runCheck(args: string[]) {
  return spawnSync(process.execPath, [SCRIPT_PATH, ...args], {
    encoding: 'utf8',
  });
}

describe('skills/dedupe/scripts/check.ts', () => {
  let tempDir: string;

  before(() => {
    tempDir = mkdtempSync(join(tmpdir(), 'dedupe-check-test-'));
  });

  after(() => {
    rmSync(tempDir, { recursive: true, force: true });
  });

  function writeCsv(name: string, content: string): string {
    const filePath = join(tempDir, name);
    writeFileSync(filePath, content, 'utf8');
    return filePath;
  }

  it('prints usage and exits 0 with --help', () => {
    const res = runCheck(['--help']);
    assert.equal(res.status, 0);
    assert.match(res.stdout, /Usage:/i);
    assert.equal(res.stderr, '');
  });

  it('exits 0 when no id repeats', () => {
    const csv = writeCsv(
      'clean.csv',
      'id,item,qty\n1001,widget,4\n1002,gadget,1\n1003,widget,2\n',
    );
    const res = runCheck([csv]);
    assert.equal(res.status, 0);
    assert.equal(res.stdout, '');
    assert.equal(res.stderr, '');
  });

  it('exits 1 and prints each repeated id once', () => {
    const csv = writeCsv(
      'dupes.csv',
      'id,item,qty\n1001,widget,4\n1002,gadget,1\n1003,widget,2\n1002,gadget,1\n1002,gadget,5\n1001,widget,9\n',
    );
    const res = runCheck([csv]);
    assert.equal(res.status, 1);
    assert.deepEqual(res.stdout.trim().split('\n'), ['1002', '1001']);
    assert.equal(res.stderr, '');
  });

  it('treats the first line as a header and does not flag header matching a row id', () => {
    const csv = writeCsv('header-match.csv', 'id,item,qty\nid,widget,1\n');
    const res = runCheck([csv]);
    assert.equal(res.status, 0);
    assert.equal(res.stdout, '');
  });

  it('handles header-only and empty files cleanly', () => {
    const headerOnly = writeCsv('header-only.csv', 'id,item,qty\n');
    const empty = writeCsv('empty.csv', '');
    assert.equal(runCheck([headerOnly]).status, 0);
    assert.equal(runCheck([empty]).status, 0);
  });

  it('handles CRLF line endings and quoted first-column ids', () => {
    const csv = writeCsv(
      'quoted-crlf.csv',
      'id,item,qty\r\n"a,1",widget,1\r\n"b""2",gadget,2\r\n"a,1",widget,3\r\n',
    );
    const res = runCheck([csv]);
    assert.equal(res.status, 1);
    assert.equal(res.stdout.trim(), 'a,1');
  });

  it('checks multiple CSV files passed as arguments', () => {
    const first = writeCsv('multi-1.csv', 'id,item\n10,a\n20,b\n10,c\n');
    const second = writeCsv('multi-2.csv', 'id,item\n30,d\n40,e\n40,f\n');
    const res = runCheck([first, second]);
    assert.equal(res.status, 1);
    assert.deepEqual(res.stdout.trim().split('\n'), ['10', '40']);
  });

  it('exits 2 when a file cannot be read', () => {
    const missing = join(tempDir, 'does-not-exist.csv');
    const res = runCheck([missing]);
    assert.equal(res.status, 2);
    assert.match(res.stderr, /Error reading/);
  });

  it('exits 2 when any file in a multi-file invocation cannot be read', () => {
    const valid = writeCsv('valid-with-missing.csv', 'id,item\n1,a\n1,b\n');
    const missing = join(tempDir, 'also-missing.csv');
    const res = runCheck([valid, missing]);
    assert.equal(res.status, 2);
    assert.match(res.stderr, /Error reading/);
  });

  it('exits 2 when no files are provided', () => {
    const res = runCheck([]);
    assert.equal(res.status, 2);
    assert.match(res.stderr, /Usage:/i);
  });
});
