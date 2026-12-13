import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import { findDuplicateIds, parseFirstColumn } from "./check.ts";

const SCRIPT_PATH = join(dirname(fileURLToPath(import.meta.url)), "check.ts");

function runCli(args: string[]) {
  return spawnSync(process.execPath, [SCRIPT_PATH, ...args], {
    encoding: "utf8",
  });
}

function withTempDir(fn: (dir: string) => void): void {
  const dir = mkdtempSync(join(tmpdir(), "dedupe-check-test-"));
  try {
    fn(dir);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

describe("parseFirstColumn", () => {
  it("extracts an unquoted first column", () => {
    assert.equal(parseFirstColumn("1001,widget,4"), "1001");
    assert.equal(parseFirstColumn("only-id"), "only-id");
    assert.equal(parseFirstColumn("  1002 ,widget,1"), "1002");
  });

  it("extracts a quoted first column with commas and escaped quotes", () => {
    assert.equal(parseFirstColumn('"a,b",widget,1'), "a,b");
    assert.equal(parseFirstColumn('"a""b",widget,1'), 'a"b');
  });
});

describe("findDuplicateIds", () => {
  it("returns empty array when no ids repeat", () => {
    const csv = "id,item,qty\n1001,widget,4\n1002,gadget,1\n1003,widget,2\n";
    assert.deepEqual(findDuplicateIds(csv), []);
  });

  it("ignores the header line even when a data row matches the header value", () => {
    const csv = "id,item,qty\nid,widget,1\n1001,gadget,2\n";
    assert.deepEqual(findDuplicateIds(csv), []);
  });

  it("returns each repeated id once in order of first repetition", () => {
    const csv = [
      "id,item,qty",
      "1001,widget,1",
      "1002,gadget,1",
      "1002,gadget,2",
      "1001,widget,3",
      "1002,gadget,4",
      "",
    ].join("\n");
    assert.deepEqual(findDuplicateIds(csv), ["1002", "1001"]);
  });

  it("handles CRLF line endings, UTF-8 BOM, and quoted ids", () => {
    const csv = '\uFEFFid,item\r\n"1,001",a\r\n"1,002",b\r\n"1,001",c\r\n';
    assert.deepEqual(findDuplicateIds(csv), ["1,001"]);
  });
});

describe("check.ts CLI", () => {
  it("prints usage and exits 0 with --help", () => {
    const res = runCli(["--help"]);
    assert.equal(res.status, 0);
    assert.match(res.stdout, /Usage:/);
    assert.equal(res.stderr, "");
  });

  it("exits 0 when no id repeats across one or more CSV files", () => {
    withTempDir((dir) => {
      const fileA = join(dir, "a.csv");
      const fileB = join(dir, "b.csv");
      writeFileSync(fileA, "id,item,qty\n1001,widget,4\n1002,gadget,1\n");
      writeFileSync(fileB, "id,item,qty\n2001,widget,2\n2002,gadget,3\n");

      const res = runCli([fileA, fileB]);
      assert.equal(res.status, 0);
      assert.equal(res.stdout, "");
      assert.equal(res.stderr, "");
    });
  });

  it("exits 1 and prints each repeated id when duplicates exist", () => {
    withTempDir((dir) => {
      const file = join(dir, "orders.csv");
      writeFileSync(
        file,
        "id,item,qty\n1001,widget,4\n1002,gadget,1\n1003,widget,2\n1002,gadget,1\n1001,widget,9\n1002,gadget,5\n"
      );

      const res = runCli([file]);
      assert.equal(res.status, 1);
      assert.deepEqual(res.stdout.trim().split("\n"), ["1002", "1001"]);
      assert.equal(res.stderr, "");
    });
  });

  it("exits 1 when one of multiple files has repeated ids", () => {
    withTempDir((dir) => {
      const clean = join(dir, "clean.csv");
      const dirty = join(dir, "dirty.csv");
      writeFileSync(clean, "id,item\n1001,a\n1002,b\n");
      writeFileSync(dirty, "id,item\n2001,a\n2001,b\n");

      const res = runCli([clean, dirty]);
      assert.equal(res.status, 1);
      assert.equal(res.stdout.trim(), "2001");
      assert.equal(res.stderr, "");
    });
  });

  it("exits 2 when a file cannot be read", () => {
    withTempDir((dir) => {
      const missing = join(dir, "does-not-exist.csv");
      const res = runCli([missing]);
      assert.equal(res.status, 2);
      assert.match(res.stderr, /Error reading/);
    });
  });

  it("exits 2 when an unreadable file is passed alongside a readable file", () => {
    withTempDir((dir) => {
      const valid = join(dir, "valid.csv");
      const missing = join(dir, "missing.csv");
      writeFileSync(valid, "id,item\n1001,a\n1002,b\n");

      const res = runCli([valid, missing]);
      assert.equal(res.status, 2);
      assert.match(res.stderr, /Error reading/);
    });
  });

  it("exits 2 when no files are provided", () => {
    const res = runCli([]);
    assert.equal(res.status, 2);
    assert.match(res.stderr, /Usage:/);
  });
});
