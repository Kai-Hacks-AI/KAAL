import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, describe, it } from "node:test";
import { fileURLToPath } from "node:url";

const SCRIPT_PATH = join(dirname(fileURLToPath(import.meta.url)), "check.ts");

function runCheck(args: string[]) {
  return spawnSync(process.execPath, [SCRIPT_PATH, ...args], {
    encoding: "utf8",
  });
}

describe("skills/dedupe/scripts/check.ts", () => {
  const tempDir = mkdtempSync(join(tmpdir(), "dedupe-check-test-"));

  after(() => {
    rmSync(tempDir, { recursive: true, force: true });
  });

  function writeCsv(name: string, content: string): string {
    const filePath = join(tempDir, name);
    writeFileSync(filePath, content, "utf8");
    return filePath;
  }

  it("prints usage and exits 0 with --help", () => {
    const result = runCheck(["--help"]);
    assert.equal(result.status, 0);
    assert.match(result.stdout, /Usage:/);
    assert.equal(result.stderr, "");
  });

  it("exits 0 when no id repeats", () => {
    const csv = writeCsv(
      "clean.csv",
      "id,item,qty\n1001,widget,4\n1002,gadget,1\n1003,widget,2\n",
    );
    const result = runCheck([csv]);
    assert.equal(result.status, 0);
    assert.equal(result.stdout, "");
    assert.equal(result.stderr, "");
  });

  it("exits 1 and prints each repeated id", () => {
    const csv = writeCsv(
      "duplicates.csv",
      "id,item,qty\n1001,widget,4\n1002,gadget,1\n1003,widget,2\n1002,gadget,1\n1001,widget,9\n1002,gadget,5\n",
    );
    const result = runCheck([csv]);
    assert.equal(result.status, 1);
    assert.deepEqual(result.stdout.trim().split("\n"), ["1002", "1001"]);
    assert.equal(result.stderr, "");
  });

  it("ignores the header line even if a data id matches the header", () => {
    const csv = writeCsv(
      "header-match.csv",
      "id,item,qty\nid,widget,1\n1002,gadget,2\n",
    );
    const result = runCheck([csv]);
    assert.equal(result.status, 0);
    assert.equal(result.stdout, "");
  });

  it("handles CRLF line endings, blank lines, and quoted first-column ids", () => {
    const csv = writeCsv(
      "quoted.csv",
      'id,item,qty\r\n"10,01",widget,1\r\n\r\n"10,02",gadget,2\r\n"10,01",widget,3\r\n',
    );
    const result = runCheck([csv]);
    assert.equal(result.status, 1);
    assert.deepEqual(result.stdout.trim().split("\n"), ["10,01"]);
  });

  it("checks multiple CSV files given as arguments", () => {
    const clean = writeCsv("multi-clean.csv", "id,item\n2001,a\n2002,b\n");
    const clean2 = writeCsv("multi-clean-2.csv", "id,item\n2001,a\n2003,c\n");
    const dup = writeCsv("multi-dup.csv", "id,item\n3001,a\n3001,b\n");

    const okResult = runCheck([clean, clean2]);
    assert.equal(okResult.status, 0);
    assert.equal(okResult.stdout, "");

    const dupResult = runCheck([clean, dup]);
    assert.equal(dupResult.status, 1);
    assert.deepEqual(dupResult.stdout.trim().split("\n"), ["3001"]);
  });

  it("exits 2 when a file cannot be read", () => {
    const missing = join(tempDir, "does-not-exist.csv");
    const result = runCheck([missing]);
    assert.equal(result.status, 2);
    assert.match(result.stderr, /cannot read/i);
  });

  it("exits 2 when one of multiple files cannot be read", () => {
    const clean = writeCsv("readable.csv", "id,item\n4001,a\n");
    const missing = join(tempDir, "missing-second.csv");
    const result = runCheck([clean, missing]);
    assert.equal(result.status, 2);
    assert.match(result.stderr, /cannot read/i);
  });

  it("exits 2 when no files are provided", () => {
    const result = runCheck([]);
    assert.equal(result.status, 2);
    assert.match(result.stderr, /Usage:/);
  });
});
