import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, before, describe, it } from "node:test";
import { fileURLToPath } from "node:url";

const SCRIPT_PATH = join(dirname(fileURLToPath(import.meta.url)), "check.ts");

function runScript(args: string[]) {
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
    const result = runScript(["--help"]);
    assert.equal(result.status, 0);
    assert.match(result.stdout, /Usage:/);
    assert.equal(result.stderr, "");
  });

  it("exits 0 when no ids repeat in a single CSV", () => {
    const file = writeCsv(
      "clean.csv",
      "id,item,qty\n1001,widget,4\n1002,gadget,1\n1003,widget,2\n",
    );
    const result = runScript([file]);
    assert.equal(result.status, 0);
    assert.equal(result.stdout, "");
    assert.equal(result.stderr, "");
  });

  it("ignores the header row even if a data id matches the header", () => {
    const file = writeCsv("header-match.csv", "id,item,qty\nid,widget,1\n");
    const result = runScript([file]);
    assert.equal(result.status, 0);
    assert.equal(result.stdout, "");
  });

  it("exits 0 for a header-only CSV", () => {
    const file = writeCsv("header-only.csv", "id,item,qty\n");
    const result = runScript([file]);
    assert.equal(result.status, 0);
    assert.equal(result.stdout, "");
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
        "1002,gadget,3",
        "1001,widget,5",
        "",
      ].join("\n"),
    );
    const result = runScript([file]);
    assert.equal(result.status, 1);
    assert.deepEqual(result.stdout.trim().split("\n"), ["1002", "1001"]);
    assert.equal(result.stderr, "");
  });

  it("handles CRLF line endings and quoted first-column values", () => {
    const file = writeCsv(
      "quoted-crlf.csv",
      'id,item,qty\r\n"1001,a",widget,1\r\n1002,gadget,2\r\n"1001,a",widget,3\r\n',
    );
    const result = runScript([file]);
    assert.equal(result.status, 1);
    assert.deepEqual(result.stdout.trim().split("\n"), ["1001,a"]);
  });

  it("checks multiple CSV files and detects duplicates across files", () => {
    const fileA = writeCsv("a.csv", "id,item,qty\n2001,widget,1\n2002,gadget,2\n");
    const fileB = writeCsv("b.csv", "id,item,qty\n2003,widget,1\n2002,gadget,5\n");
    const result = runScript([fileA, fileB]);
    assert.equal(result.status, 1);
    assert.deepEqual(result.stdout.trim().split("\n"), ["2002"]);
  });

  it("exits 0 across multiple CSV files when all ids are unique", () => {
    const fileA = writeCsv("unique-a.csv", "id,item,qty\n3001,widget,1\n");
    const fileB = writeCsv("unique-b.csv", "id,item,qty\n3002,gadget,2\n");
    const result = runScript([fileA, fileB]);
    assert.equal(result.status, 0);
    assert.equal(result.stdout, "");
  });

  it("exits 2 when a file cannot be read", () => {
    const missing = join(tempDir, "does-not-exist.csv");
    const result = runScript([missing]);
    assert.equal(result.status, 2);
    assert.match(result.stderr, /cannot read file/i);
  });

  it("exits 2 when one of multiple files cannot be read", () => {
    const existing = writeCsv("existing.csv", "id,item,qty\n1,a,1\n1,a,2\n");
    const missing = join(tempDir, "missing.csv");
    const result = runScript([existing, missing]);
    assert.equal(result.status, 2);
    assert.match(result.stderr, /cannot read file/i);
  });

  it("exits 2 when no files are provided", () => {
    const result = runScript([]);
    assert.equal(result.status, 2);
    assert.match(result.stderr, /no CSV files/i);
  });
});
