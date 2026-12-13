import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, describe, it } from "node:test";
import { fileURLToPath } from "node:url";

const SCRIPT_PATH = fileURLToPath(new URL("./check.ts", import.meta.url));

function runCheck(args: string[]) {
  return spawnSync(process.execPath, [SCRIPT_PATH, ...args], {
    encoding: "utf8",
  });
}

describe("skills/dedupe/scripts/check.ts", () => {
  let tempDir: string;

  before(() => {
    tempDir = mkdtempSync(join(tmpdir(), "dedupe-check-test-"));
  });

  after(() => {
    rmSync(tempDir, { recursive: true, force: true });
  });

  function writeCsv(name: string, content: string): string {
    const filePath = join(tempDir, name);
    writeFileSync(filePath, content, "utf8");
    return filePath;
  }

  it("prints usage and exits 0 with --help", () => {
    const res = runCheck(["--help"]);
    assert.equal(res.status, 0);
    assert.match(res.stdout, /Usage:/);
    assert.match(res.stdout, /--help/);
    assert.equal(res.stderr, "");
  });

  it("exits 0 when a CSV has no repeated ids", () => {
    const file = writeCsv(
      "unique.csv",
      "id,item,qty\n1001,widget,4\n1002,gadget,1\n1003,widget,2\n",
    );
    const res = runCheck([file]);
    assert.equal(res.status, 0);
    assert.equal(res.stdout, "");
    assert.equal(res.stderr, "");
  });

  it("exits 1 and prints each repeated id when duplicates exist", () => {
    const file = writeCsv(
      "dupes.csv",
      "id,item,qty\n1001,widget,4\n1002,gadget,1\n1003,widget,2\n1002,gadget,1\n1001,widget,9\n1002,gadget,3\n",
    );
    const res = runCheck([file]);
    assert.equal(res.status, 1);
    assert.deepEqual(res.stdout.trim().split("\n"), ["1002", "1001"]);
    assert.equal(res.stderr, "");
  });

  it("ignores the header line even if a data id matches the header", () => {
    const file = writeCsv("header-match.csv", "id,item,qty\nid,widget,1\n");
    const res = runCheck([file]);
    assert.equal(res.status, 0);
    assert.equal(res.stdout, "");
  });

  it("exits 0 for a header-only CSV", () => {
    const file = writeCsv("header-only.csv", "id,item,qty\n");
    const res = runCheck([file]);
    assert.equal(res.status, 0);
    assert.equal(res.stdout, "");
  });

  it("handles CRLF line endings and quoted first-column values", () => {
    const file = writeCsv(
      "quoted-crlf.csv",
      'id,item,qty\r\n"100,1",widget,1\r\n"100""2",gadget,2\r\n"100,1",widget,3\r\n',
    );
    const res = runCheck([file]);
    assert.equal(res.status, 1);
    assert.deepEqual(res.stdout.trim().split("\n"), ["100,1"]);
  });

  it("checks multiple CSV files with no repeated ids", () => {
    const fileA = writeCsv("multi-a.csv", "id,item\n2001,a\n2002,b\n");
    const fileB = writeCsv("multi-b.csv", "id,item\n2003,c\n2004,d\n");
    const res = runCheck([fileA, fileB]);
    assert.equal(res.status, 0);
    assert.equal(res.stdout, "");
  });

  it("detects repeated ids across multiple CSV files", () => {
    const fileA = writeCsv("cross-a.csv", "id,item\n3001,a\n3002,b\n");
    const fileB = writeCsv("cross-b.csv", "id,item\n3002,c\n3003,d\n");
    const res = runCheck([fileA, fileB]);
    assert.equal(res.status, 1);
    assert.deepEqual(res.stdout.trim().split("\n"), ["3002"]);
  });

  it("exits 2 when a file cannot be read", () => {
    const missing = join(tempDir, "does-not-exist.csv");
    const res = runCheck([missing]);
    assert.equal(res.status, 2);
    assert.notEqual(res.stderr.trim(), "");
  });

  it("exits 2 when a directory is passed instead of a readable file", () => {
    const res = runCheck([tempDir]);
    assert.equal(res.status, 2);
    assert.notEqual(res.stderr.trim(), "");
  });

  it("exits 2 when no file arguments are provided", () => {
    const res = runCheck([]);
    assert.equal(res.status, 2);
    assert.notEqual(res.stderr.trim(), "");
  });
});
