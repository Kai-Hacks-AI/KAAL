import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, before, describe, it } from "node:test";
import { fileURLToPath } from "node:url";

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url));
const CHECK_SCRIPT = join(SCRIPT_DIR, "check.ts");

function runCheck(args: string[]) {
  return spawnSync(process.execPath, [CHECK_SCRIPT, ...args], {
    encoding: "utf8",
  });
}

describe("skills/dedupe/scripts/check.ts", () => {
  let workDir: string;

  before(() => {
    workDir = mkdtempSync(join(tmpdir(), "dedupe-check-test-"));
  });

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

  it("prints usage and exits 0 with -h", () => {
    const res = runCheck(["-h"]);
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

  it("exits 1 and prints each repeated id when duplicates exist", () => {
    const file = writeCsv(
      "dupes.csv",
      [
        "id,item,qty",
        "1001,widget,4",
        "1002,gadget,1",
        "1003,widget,2",
        "1002,gadget,1",
        "1002,gadget,3",
        "1001,widget,5",
        "",
      ].join("\n"),
    );
    const res = runCheck([file]);
    assert.equal(res.status, 1);
    assert.deepEqual(res.stdout.trim().split("\n"), ["1002", "1001"]);
    assert.equal(res.stderr, "");
  });

  it("ignores the header line even if a row id matches the header", () => {
    const file = writeCsv("header-match.csv", "id,item\nid,widget\n");
    const res = runCheck([file]);
    assert.equal(res.status, 0);
    assert.equal(res.stdout, "");
  });

  it("handles empty files, header-only files, CRLF endings, and quoted ids", () => {
    const empty = writeCsv("empty.csv", "");
    const headerOnly = writeCsv("header-only.csv", "id,item\n");
    const crlfAndQuoted = writeCsv(
      "crlf.csv",
      'id,item\r\n"10,01",widget\r\n"10,02",gadget\r\n"10,01",widget\r\n',
    );

    assert.equal(runCheck([empty, headerOnly]).status, 0);

    const res = runCheck([crlfAndQuoted]);
    assert.equal(res.status, 1);
    assert.deepEqual(res.stdout.trim().split("\n"), ["10,01"]);
  });

  it("checks multiple CSV files passed as arguments", () => {
    const clean = writeCsv("clean.csv", "id,item\n2001,a\n2002,b\n");
    const withDupe = writeCsv(
      "with-dupe.csv",
      "id,item\n3001,a\n3002,b\n3001,c\n",
    );

    const okRes = runCheck([clean, clean]);
    assert.equal(okRes.status, 0);
    assert.equal(okRes.stdout, "");

    const dupeRes = runCheck([clean, withDupe]);
    assert.equal(dupeRes.status, 1);
    assert.deepEqual(dupeRes.stdout.trim().split("\n"), ["3001"]);
  });

  it("exits 2 when a file cannot be read", () => {
    const missing = join(workDir, "does-not-exist.csv");
    const res = runCheck([missing]);
    assert.equal(res.status, 2);
    assert.match(res.stderr, /Error reading/);
  });

  it("exits 2 when no file arguments are provided", () => {
    const res = runCheck([]);
    assert.equal(res.status, 2);
    assert.match(res.stderr, /Usage:/i);
  });
});
