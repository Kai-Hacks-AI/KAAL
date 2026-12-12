import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, before, describe, it } from "node:test";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const scriptPath = join(here, "check.ts");

function runCheck(args: string[]) {
  return spawnSync(process.execPath, [scriptPath, ...args], {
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
    assert.match(res.stdout, /Usage:/i);
    assert.match(res.stdout, /--help/);
    assert.equal(res.stderr, "");
  });

  it("exits 0 and prints nothing when no id repeats", () => {
    const csv = writeCsv(
      "unique.csv",
      "id,item,qty\n1001,widget,4\n1002,gadget,1\n1003,widget,2\n",
    );
    const res = runCheck([csv]);
    assert.equal(res.status, 0);
    assert.equal(res.stdout, "");
    assert.equal(res.stderr, "");
  });

  it("exits 1 and prints each repeated id once", () => {
    const csv = writeCsv(
      "dupes.csv",
      [
        "id,item,qty",
        "1001,widget,4",
        "1002,gadget,1",
        "1003,widget,2",
        "1002,gadget,1",
        "1001,widget,9",
        "1002,gadget,3",
        "",
      ].join("\n"),
    );
    const res = runCheck([csv]);
    assert.equal(res.status, 1);
    assert.deepEqual(res.stdout.trim().split("\n"), ["1002", "1001"]);
    assert.equal(res.stderr, "");
  });

  it("ignores the header line even if a data row has the same value as the header", () => {
    const csv = writeCsv("header-match.csv", "id,item\nid,widget\n1001,gadget\n");
    const res = runCheck([csv]);
    assert.equal(res.status, 0);
    assert.equal(res.stdout, "");
  });

  it("handles CRLF line endings, quoted first columns, and empty/header-only files", () => {
    const crlf = writeCsv(
      "crlf.csv",
      'id,item\r\n"10,01",widget\r\n"10,02",gadget\r\n"10,01",other\r\n',
    );
    const crlfRes = runCheck([crlf]);
    assert.equal(crlfRes.status, 1);
    assert.deepEqual(crlfRes.stdout.trim().split("\n"), ["10,01"]);

    const headerOnly = writeCsv("header-only.csv", "id,item\n");
    const headerOnlyRes = runCheck([headerOnly]);
    assert.equal(headerOnlyRes.status, 0);
    assert.equal(headerOnlyRes.stdout, "");
  });

  it("checks multiple CSV files given as arguments", () => {
    const clean1 = writeCsv("clean1.csv", "id,item\n1001,a\n1002,b\n");
    const clean2 = writeCsv("clean2.csv", "id,item\n1001,c\n1003,d\n");
    const dirty = writeCsv("dirty.csv", "id,item\n2001,a\n2001,b\n");

    const okRes = runCheck([clean1, clean2]);
    assert.equal(okRes.status, 0);
    assert.equal(okRes.stdout, "");

    const failRes = runCheck([clean1, dirty]);
    assert.equal(failRes.status, 1);
    assert.deepEqual(failRes.stdout.trim().split("\n"), ["2001"]);
  });

  it("exits 2 when a file cannot be read", () => {
    const missing = join(tempDir, "does-not-exist.csv");
    const res = runCheck([missing]);
    assert.equal(res.status, 2);
    assert.notEqual(res.stderr.trim(), "");
  });

  it("exits 2 when no files are provided", () => {
    const res = runCheck([]);
    assert.equal(res.status, 2);
    assert.notEqual(res.stderr.trim(), "");
  });
});
