import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { after, before, describe, it } from "node:test";
import { fileURLToPath } from "node:url";

import { findRepeatedIds } from "./check.ts";

const SCRIPT_PATH = resolve(dirname(fileURLToPath(import.meta.url)), "check.ts");

function runCli(args: string[]) {
  return spawnSync(process.execPath, [SCRIPT_PATH, ...args], {
    encoding: "utf8",
  });
}

describe("check.ts CLI", () => {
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
    const result = runCli(["--help"]);
    assert.equal(result.status, 0);
    assert.match(result.stdout, /Usage:/i);
    assert.match(result.stdout, /--help/);
  });

  it("exits 0 with no output when no id repeats", () => {
    const file = writeCsv(
      "clean.csv",
      "id,item,qty\n1001,widget,4\n1002,gadget,1\n1003,widget,2\n",
    );
    const result = runCli([file]);
    assert.equal(result.status, 0);
    assert.equal(result.stdout, "");
  });

  it("exits 1 and prints each repeated id once", () => {
    const file = writeCsv(
      "dupes.csv",
      "id,item,qty\n1001,widget,4\n1002,gadget,1\n1002,gadget,2\n1003,bolt,1\n1002,gadget,3\n1001,widget,5\n",
    );
    const result = runCli([file]);
    assert.equal(result.status, 1);
    assert.deepEqual(result.stdout.trim().split("\n"), ["1002", "1001"]);
  });

  it("skips the header line even if a data row has the same value", () => {
    const file = writeCsv("header-match.csv", "id,item\nid,first\n1002,second\n");
    const result = runCli([file]);
    assert.equal(result.status, 0);
    assert.equal(result.stdout, "");
  });

  it("checks multiple CSV files passed as arguments", () => {
    const clean = writeCsv("multi-clean.csv", "id,item\n1001,a\n1002,b\n");
    const dupes = writeCsv("multi-dupes.csv", "id,item\n2001,a\n2002,b\n2001,c\n");
    const result = runCli([clean, dupes]);
    assert.equal(result.status, 1);
    assert.deepEqual(result.stdout.trim().split("\n"), ["2001"]);
  });

  it("exits 0 for header-only or empty CSV files", () => {
    const headerOnly = writeCsv("header-only.csv", "id,item,qty\n");
    const empty = writeCsv("empty.csv", "");
    const result = runCli([headerOnly, empty]);
    assert.equal(result.status, 0);
    assert.equal(result.stdout, "");
  });

  it("exits 2 when a file cannot be read", () => {
    const missing = join(tempDir, "does-not-exist.csv");
    const result = runCli([missing]);
    assert.equal(result.status, 2);
    assert.match(result.stderr, /cannot read/i);
  });

  it("exits 2 when a directory is passed instead of a file", () => {
    const result = runCli([tempDir]);
    assert.equal(result.status, 2);
    assert.match(result.stderr, /cannot read/i);
  });

  it("exits 2 when no files are provided", () => {
    const result = runCli([]);
    assert.equal(result.status, 2);
    assert.match(result.stderr, /no CSV files/i);
  });
});

describe("findRepeatedIds", () => {
  it("handles CRLF line endings and quoted first-column values", () => {
    const csv = 'id,item\r\n"1001,a",widget\r\n"1002",gadget\r\n"1001,a",bolt\r\n';
    assert.deepEqual(findRepeatedIds(csv), ["1001,a"]);
  });
});
