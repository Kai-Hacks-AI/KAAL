import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, describe, it } from "node:test";
import { fileURLToPath } from "node:url";

const CHECK_SCRIPT = fileURLToPath(new URL("./check.ts", import.meta.url));

function runCheck(args: string[]) {
  return spawnSync(process.execPath, [CHECK_SCRIPT, ...args], {
    encoding: "utf8",
  });
}

describe("skills/dedupe/scripts/check.ts", () => {
  const workDir = mkdtempSync(join(tmpdir(), "dedupe-check-test-"));

  after(() => {
    rmSync(workDir, { recursive: true, force: true });
  });

  function writeCsv(name: string, content: string): string {
    const filePath = join(workDir, name);
    writeFileSync(filePath, content, "utf8");
    return filePath;
  }

  it("prints usage and exits 0 with --help", () => {
    const res = runCheck(["--help"]);
    assert.equal(res.status, 0);
    assert.match(res.stdout, /Usage:/i);
    assert.equal(res.stderr, "");
  });

  it("exits 0 when no id repeats", () => {
    const file = writeCsv(
      "unique.csv",
      "id,item,qty\n1001,widget,4\n1002,gadget,1\n1003,widget,2\n",
    );
    const res = runCheck([file]);
    assert.equal(res.status, 0);
    assert.equal(res.stdout, "");
    assert.equal(res.stderr, "");
  });

  it("exits 1 and prints each repeated id once", () => {
    const file = writeCsv(
      "dupes.csv",
      [
        "id,item,qty",
        "1001,widget,4",
        "1002,gadget,1",
        "1003,widget,2",
        "1002,gadget,1",
        "1001,widget,9",
        "1002,gadget,5",
        "",
      ].join("\n"),
    );
    const res = runCheck([file]);
    assert.equal(res.status, 1);
    const lines = res.stdout.trim().split("\n");
    assert.deepEqual(lines, ["1002", "1001"]);
    assert.equal(res.stderr, "");
  });

  it("ignores the header row even if a data id matches the header", () => {
    const file = writeCsv(
      "header-match.csv",
      "id,item,qty\nid,widget,1\n1001,gadget,2\n",
    );
    const res = runCheck([file]);
    assert.equal(res.status, 0);
    assert.equal(res.stdout, "");
  });

  it("handles header-only CSV files", () => {
    const file = writeCsv("empty.csv", "id,item,qty\n");
    const res = runCheck([file]);
    assert.equal(res.status, 0);
    assert.equal(res.stdout, "");
  });

  it("handles CRLF line endings, blank lines, and quoted first-column ids", () => {
    const file = writeCsv(
      "crlf-quoted.csv",
      'id,item,qty\r\n"1002",gadget,1\r\n\r\n1002,widget,3\r\n',
    );
    const res = runCheck([file]);
    assert.equal(res.status, 1);
    assert.deepEqual(res.stdout.trim().split("\n"), ["1002"]);
  });

  it("checks multiple CSV files given as arguments", () => {
    const clean = writeCsv("multi-clean.csv", "id,item\n1,a\n2,b\n");
    const dupA = writeCsv("multi-dup-a.csv", "id,item\n10,a\n10,b\n");
    const dupB = writeCsv("multi-dup-b.csv", "id,item\n20,a\n21,b\n20,c\n");

    const okRes = runCheck([clean, clean]);
    assert.equal(okRes.status, 0);
    assert.equal(okRes.stdout, "");

    const dupRes = runCheck([clean, dupA, dupB]);
    assert.equal(dupRes.status, 1);
    assert.deepEqual(dupRes.stdout.trim().split("\n"), ["10", "20"]);
  });

  it("exits 2 when a file cannot be read", () => {
    const missing = join(workDir, "does-not-exist.csv");
    const res = runCheck([missing]);
    assert.equal(res.status, 2);
    assert.match(res.stderr, /does-not-exist\.csv/);
  });

  it("exits 2 when one of several files cannot be read", () => {
    const valid = writeCsv("valid.csv", "id,item\n1,a\n2,b\n");
    const missing = join(workDir, "missing.csv");
    const res = runCheck([valid, missing]);
    assert.equal(res.status, 2);
    assert.match(res.stderr, /missing\.csv/);
  });

  it("exits 2 when no file arguments are provided", () => {
    const res = runCheck([]);
    assert.equal(res.status, 2);
    assert.match(res.stderr, /Usage:/i);
  });
});
