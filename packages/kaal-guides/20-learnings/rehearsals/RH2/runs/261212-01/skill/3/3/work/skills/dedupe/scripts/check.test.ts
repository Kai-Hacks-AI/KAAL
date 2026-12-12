import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { findDuplicateIds, parseFirstColumn } from "./check.ts";

const SCRIPT_PATH = join(dirname(fileURLToPath(import.meta.url)), "check.ts");

function runCli(args: string[]): { status: number | null; stdout: string; stderr: string } {
  const result = spawnSync(process.execPath, [SCRIPT_PATH, ...args], {
    encoding: "utf8",
  });
  return {
    status: result.status,
    stdout: result.stdout ?? "",
    stderr: result.stderr ?? "",
  };
}

describe("parseFirstColumn and findDuplicateIds", () => {
  it("extracts unquoted and quoted first-column values", () => {
    assert.equal(parseFirstColumn("1001,widget,4"), "1001");
    assert.equal(parseFirstColumn('"1001",widget,4'), "1001");
    assert.equal(parseFirstColumn('"a,b",widget,4'), "a,b");
    assert.equal(parseFirstColumn('"a""b",widget,4'), 'a"b');
    assert.equal(parseFirstColumn("only-one-column"), "only-one-column");
  });

  it("skips the header line and ignores blank lines", () => {
    const csv = "id,item,qty\n\nid,widget,1\n1001,gadget,2\n\n";
    assert.deepEqual(findDuplicateIds(csv), []);
  });

  it("reports each repeated id once in order of first repetition", () => {
    const csv = [
      "id,item,qty",
      "1001,widget,4",
      "1002,gadget,1",
      "1003,widget,2",
      "1002,gadget,1",
      "1001,widget,5",
      "1002,gadget,3",
    ].join("\r\n");
    assert.deepEqual(findDuplicateIds(csv), ["1002", "1001"]);
  });

  it("handles UTF-8 BOM and quoted duplicates", () => {
    const csv = '\uFEFFid,item\n"1002",a\n1002,b\n"x,y",c\n"x,y",d\n';
    assert.deepEqual(findDuplicateIds(csv), ["1002", "x,y"]);
  });
});

describe("check.ts CLI", () => {
  let tempDir: string;
  let cleanCsv: string;
  let dupCsv: string;
  let dupCsv2: string;
  let headerOnlyCsv: string;

  before(() => {
    tempDir = mkdtempSync(join(tmpdir(), "dedupe-check-test-"));
    cleanCsv = join(tempDir, "clean.csv");
    dupCsv = join(tempDir, "dups.csv");
    dupCsv2 = join(tempDir, "dups2.csv");
    headerOnlyCsv = join(tempDir, "header-only.csv");

    writeFileSync(
      cleanCsv,
      "id,item,qty\n1001,widget,4\n1002,gadget,1\n1003,widget,2\n",
      "utf8",
    );
    writeFileSync(
      dupCsv,
      "id,item,qty\n1001,widget,4\n1002,gadget,1\n1003,widget,2\n1002,gadget,1\n1003,widget,9\n1002,gadget,7\n",
      "utf8",
    );
    writeFileSync(
      dupCsv2,
      "id,item,qty\n2001,alpha,1\n2001,beta,2\n",
      "utf8",
    );
    writeFileSync(headerOnlyCsv, "id,item,qty\n", "utf8");
  });

  after(() => {
    rmSync(tempDir, { recursive: true, force: true });
  });

  it("prints usage and exits 0 with --help", () => {
    const res = runCli(["--help"]);
    assert.equal(res.status, 0);
    assert.match(res.stdout, /Usage:/);
    assert.equal(res.stderr, "");
  });

  it("exits 0 when no id repeats in a single file", () => {
    const res = runCli([cleanCsv]);
    assert.equal(res.status, 0);
    assert.equal(res.stdout, "");
    assert.equal(res.stderr, "");
  });

  it("exits 0 for a header-only CSV", () => {
    const res = runCli([headerOnlyCsv]);
    assert.equal(res.status, 0);
    assert.equal(res.stdout, "");
  });

  it("exits 1 and prints each repeated id once", () => {
    const res = runCli([dupCsv]);
    assert.equal(res.status, 1);
    assert.deepEqual(res.stdout.trim().split("\n"), ["1002", "1003"]);
    assert.equal(res.stderr, "");
  });

  it("checks multiple CSV files and exits 0 when none have repeats", () => {
    const res = runCli([cleanCsv, headerOnlyCsv]);
    assert.equal(res.status, 0);
    assert.equal(res.stdout, "");
  });

  it("checks multiple CSV files and exits 1 when any file has repeated ids", () => {
    const res = runCli([cleanCsv, dupCsv, dupCsv2]);
    assert.equal(res.status, 1);
    assert.match(res.stdout, /1002/);
    assert.match(res.stdout, /1003/);
    assert.match(res.stdout, /2001/);
  });

  it("exits 2 when a file cannot be read", () => {
    const missing = join(tempDir, "does-not-exist.csv");
    const res = runCli([missing]);
    assert.equal(res.status, 2);
    assert.equal(res.stdout, "");
    assert.match(res.stderr, /cannot read/i);
  });

  it("exits 2 when one of multiple files cannot be read", () => {
    const missing = join(tempDir, "missing.csv");
    const res = runCli([dupCsv, missing]);
    assert.equal(res.status, 2);
    assert.match(res.stderr, /cannot read/i);
  });

  it("exits 2 when given a directory instead of a readable file", () => {
    const res = runCli([tempDir]);
    assert.equal(res.status, 2);
    assert.match(res.stderr, /cannot read/i);
  });

  it("exits 2 when no files are provided", () => {
    const res = runCli([]);
    assert.equal(res.status, 2);
    assert.match(res.stderr, /Usage:/);
  });
});
