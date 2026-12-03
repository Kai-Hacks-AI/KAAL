// hosting/C339 draft Cases T2327 and T2328. RED on main: `recordOnce` does not exist.
// Delivered by the DO into 04-test/package-check/record-once.test.mjs; T2329 (reads the source) into 04-test/engineering-check/plan/record-once.test.mjs.
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { it } from "node:test";
import * as hosting from "@kaihacksai/kaal-hosting";

const home = () => mkdtempSync(join(tmpdir(), "hosting-record-"));

it("hosting/T2327 [hosting/F137]: the first call records, the same bytes again change nothing, two simultaneous calls record once", async () => {
  const dir = home();
  try {
    const bytes = Buffer.from('{"done":true}\n');
    assert.deepEqual(await hosting.recordOnce(dir, "run-1", bytes), { recorded: true });
    const before = JSON.stringify(readdirSync(dir, { recursive: true }));
    assert.deepEqual(await hosting.recordOnce(dir, "run-1", bytes), { recorded: false });
    assert.equal(JSON.stringify(readdirSync(dir, { recursive: true })), before);
    assert.deepEqual(readFileSync(join(dir, "run-1", "record")), bytes);
    const both = await Promise.all([hosting.recordOnce(dir, "run-2", bytes), hosting.recordOnce(dir, "run-2", bytes)]);
    assert.deepEqual(both.map((r) => r.recorded).sort(), [false, true]);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

it("hosting/T2328 [hosting/F138]: other bytes under a key are refused and the original stays; bad keys are refused with nothing written", async () => {
  const dir = home();
  try {
    await hosting.recordOnce(dir, "Run-1", Buffer.from("one"));
    await assert.rejects(hosting.recordOnce(dir, "Run-1", Buffer.from("two")), { code: "RECORD_DIFFERS" });
    assert.deepEqual(readFileSync(join(dir, "Run-1", "record")), Buffer.from("one"));
    for (const key of ["", ".", "..", "a/b", "a\\b", "CON", "x".repeat(300), "run-1"]) {
      await assert.rejects(hosting.recordOnce(dir, key, Buffer.from("x")), { code: "RECORD_KEY_INVALID" }, `key ${JSON.stringify(key)}`);
    }
    assert.deepEqual(readdirSync(dir), ["Run-1"]);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
