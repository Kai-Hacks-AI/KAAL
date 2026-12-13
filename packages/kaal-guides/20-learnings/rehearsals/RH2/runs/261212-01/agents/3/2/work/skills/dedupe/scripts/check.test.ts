import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { after, before, describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import { extractFirstColumn, findDuplicateIds } from "./check.ts";

const scriptPath = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "check.ts",
);

function runCli(args: string[]) {
  return spawnSync(process.execPath, [scriptPath, ...args], {
    encoding: "utf8",
  });
}

describe("extractFirstColumn and findDuplicateIds", () => {
  it("extracts unquoted and quoted first-column values", () => {
    assert.equal(extractFirstColumn("1001,widget,4"), "1001");
    assert.equal(extractFirstColumn("only-one-col"), "only-one-col");
    assert.equal(extractFirstColumn('"a,b",widget,4'), "a,b");
    assert.equal(extractFirstColumn('"a""b",widget,4'), 'a"b');
  });

  it("ignores the header row even if a data row matches it", () => {
    const csv = "id,item,qty\nid,widget,1\n1001,gadget,2\n";
    assert.deepEqual(findDuplicateIds(csv), []);
  });

  it("reports each repeated id once in order of detection and handles CRLF", () => {
    const csv = "id,item\r\n1001,a\r\n1002,b\r\n1001,c\r\n1003,d\r\n1001,e\r\n1002,f\r\n";
    assert.deepEqual(findDuplicateIds(csv), ["1001", "1002"]);
  });

  it("handles empty and header-only inputs", () => {
    assert.deepEqual(findDuplicateIds(""), []);
    assert.deepEqual(findDuplicateIds("id,item,qty\n"), []);
  });
});

describe("check.ts CLI", () => {
  let tmpDir: string;
  let cleanCsv: string;
  let cleanCsv2: string;
  let dupCsv: string;
  let multiDupCsv: string;
  let quotedDupCsv: string;
  let headerOnlyCsv: string;

  before(() => {
    tmpDir = mkdtempSync(path.join(os.tmpdir(), "dedupe-check-test-"));
    cleanCsv = path.join(tmpDir, "clean.csv");
    cleanCsv2 = path.join(tmpDir, "clean2.csv");
    dupCsv = path.join(tmpDir, "dup.csv");
    multiDupCsv = path.join(tmpDir, "multi-dup.csv");
    quotedDupCsv = path.join(tmpDir, "quoted-dup.csv");
    headerOnlyCsv = path.join(tmpDir, "header-only.csv");

    writeFileSync(
      cleanCsv,
      "id,item,qty\n1001,widget,4\n1002,gadget,1\n1003,widget,2\n",
    );
    writeFileSync(
      cleanCsv2,
      "id,item,qty\n1001,other,1\n1004,thing,3\n",
    );
    writeFileSync(
      dupCsv,
      "id,item,qty\n1001,widget,4\n1002,gadget,1\n1003,widget,2\n1002,gadget,1\n",
    );
    writeFileSync(
      multiDupCsv,
      "id,item\nA1,x\nB2,y\nA1,z\nB2,w\nA1,q\n",
    );
    writeFileSync(
      quotedDupCsv,
      'id,item\n"1,001",widget\n"1,002",gadget\n"1,001",widget\n',
    );
    writeFileSync(headerOnlyCsv, "id,item,qty\n");
  });

  after(() => {
    rmSync(tmpDir, { recursive: true, force: true });
  });

  it("prints usage and exits 0 with --help", () => {
    const res = runCli(["--help"]);
    assert.equal(res.status, 0);
    assert.match(res.stdout, /Usage:/i);
    assert.equal(res.stderr, "");
  });

  it("exits 0 when no id repeats in a single CSV", () => {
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

  it("exits 1 and prints each repeated id for a single CSV", () => {
    const res = runCli([dupCsv]);
    assert.equal(res.status, 1);
    assert.equal(res.stdout.trim(), "1002");
    assert.equal(res.stderr, "");
  });

  it("prints multiple repeated ids once each and exits 1", () => {
    const res = runCli([multiDupCsv]);
    assert.equal(res.status, 1);
    assert.deepEqual(res.stdout.trim().split("\n"), ["A1", "B2"]);
  });

  it("handles quoted first-column ids containing commas", () => {
    const res = runCli([quotedDupCsv]);
    assert.equal(res.status, 1);
    assert.equal(res.stdout.trim(), "1,001");
  });

  it("exits 0 when multiple CSVs each have unique ids", () => {
    const res = runCli([cleanCsv, cleanCsv2]);
    assert.equal(res.status, 0);
    assert.equal(res.stdout, "");
  });

  it("exits 1 and prefixes file paths when checking multiple CSVs with duplicates", () => {
    const res = runCli([cleanCsv, dupCsv]);
    assert.equal(res.status, 1);
    assert.equal(res.stdout.trim(), `${dupCsv}: 1002`);
  });

  it("exits 2 when a file cannot be read", () => {
    const missing = path.join(tmpDir, "does-not-exist.csv");
    const res = runCli([missing]);
    assert.equal(res.status, 2);
    assert.match(res.stderr, /Error reading/);
  });

  it("exits 2 when one of multiple files cannot be read, even if another has duplicates", () => {
    const missing = path.join(tmpDir, "missing.csv");
    const res = runCli([dupCsv, missing]);
    assert.equal(res.status, 2);
    assert.match(res.stdout, /1002/);
    assert.match(res.stderr, /Error reading/);
  });

  it("exits 2 when called with no file arguments", () => {
    const res = runCli([]);
    assert.equal(res.status, 2);
    assert.match(res.stderr, /Usage:/i);
  });
});
