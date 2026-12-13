const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const { mkdtempSync, rmSync, writeFileSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const { after, before, describe, it } = require('node:test');

const scriptPath = join(__dirname, 'check.ts');

function runCheck(args: string[]) {
  return spawnSync(process.execPath, [scriptPath, ...args], {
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
    const result = runCheck(['--help']);
    assert.equal(result.status, 0);
    assert.match(result.stdout, /Usage:/);
    assert.match(result.stdout, /--help/);
  });

  it('exits 0 with no output when no id repeats', () => {
    const file = writeCsv(
      'unique.csv',
      'id,item,qty\n1001,widget,4\n1002,gadget,1\n1003,widget,2\n',
    );
    const result = runCheck([file]);
    assert.equal(result.status, 0);
    assert.equal(result.stdout, '');
    assert.equal(result.stderr, '');
  });

  it('exits 0 for a CSV containing only a header', () => {
    const file = writeCsv('header-only.csv', 'id,item,qty\n');
    const result = runCheck([file]);
    assert.equal(result.status, 0);
    assert.equal(result.stdout, '');
  });

  it('treats the first line as a header and does not count it as a duplicate', () => {
    const file = writeCsv('header-matches-row.csv', 'id,item,qty\nid,widget,1\n');
    const result = runCheck([file]);
    assert.equal(result.status, 0);
    assert.equal(result.stdout, '');
  });

  it('exits 1 and prints each repeated id once', () => {
    const file = writeCsv(
      'duplicates.csv',
      [
        'id,item,qty',
        '1001,widget,4',
        '1002,gadget,1',
        '1003,widget,2',
        '1002,gadget,1',
        '1002,gadget,3',
        '1001,widget,5',
        '',
      ].join('\n'),
    );
    const result = runCheck([file]);
    assert.equal(result.status, 1);
    assert.deepEqual(result.stdout.trim().split('\n'), ['1002', '1001']);
  });

  it('handles CRLF line endings and quoted first-column values', () => {
    const file = writeCsv(
      'quoted-crlf.csv',
      'id,item,qty\r\n"10,01",widget,1\r\n"10,02",gadget,2\r\n"10,01",widget,3\r\n',
    );
    const result = runCheck([file]);
    assert.equal(result.status, 1);
    assert.equal(result.stdout.trim(), '10,01');
  });

  it('checks multiple CSV files given as arguments', () => {
    const cleanFile = writeCsv(
      'multi-clean.csv',
      'id,item,qty\n2001,a,1\n2002,b,2\n',
    );
    const dupFile = writeCsv(
      'multi-dup.csv',
      'id,item,qty\n3001,a,1\n3001,b,2\n',
    );

    const okResult = runCheck([cleanFile, cleanFile]);
    assert.equal(okResult.status, 0);
    assert.equal(okResult.stdout, '');

    const dupResult = runCheck([cleanFile, dupFile]);
    assert.equal(dupResult.status, 1);
    assert.match(dupResult.stdout, /3001/);
  });

  it('exits 2 when a file cannot be read', () => {
    const missing = join(tempDir, 'does-not-exist.csv');
    const result = runCheck([missing]);
    assert.equal(result.status, 2);
    assert.notEqual(result.stderr.trim(), '');
  });

  it('exits 2 when any file in a multi-file invocation cannot be read', () => {
    const dupFile = writeCsv(
      'dup-with-missing.csv',
      'id,item,qty\n4001,a,1\n4001,b,2\n',
    );
    const missing = join(tempDir, 'also-missing.csv');
    const result = runCheck([dupFile, missing]);
    assert.equal(result.status, 2);
    assert.notEqual(result.stderr.trim(), '');
  });

  it('exits 2 when given no file arguments', () => {
    const result = runCheck([]);
    assert.equal(result.status, 2);
    assert.match(result.stderr, /Usage:/);
  });
});
