/*---
id: TC767
guid: d571b871-0ced-4fc5-9769-d49373429847
verifies: [ef3a64f4-fd8b-45e9-b8cb-84def58729ce]
---*/
// Change Case of CHG73: it dies with the Change. It runs the real impact.sh against a fixture main that holds the conf source installed as the WIRE will install it.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

const cfg = new URL("../../../../13-source/github/config/", import.meta.url).pathname;
const impact = new URL("../../../../../.github/scripts/impact.sh", import.meta.url).pathname;
const cleanEnv = () => { const e = { ...process.env }; delete e.NODE_TEST_CONTEXT; return e; };

test("GAP1: hosts.github.conf exists and impact.sh decides HOSTS impact from it", () => {
  assert.ok(existsSync(cfg + "hosts.github.conf"), "engineering/13-source/github/config/hosts.github.conf exists");
  assert.match(readFileSync(cfg + "hosts.github.conf", "utf8"), /^# Source of \.github\/\.kaal\/config\/hosts\.conf/m);
  const main = mkdtempSync(join(tmpdir(), "chg73-"));
  mkdirSync(join(main, ".github/.kaal/config"), { recursive: true });
  copyFileSync(cfg + "hosts.github.conf", join(main, ".github/.kaal/config/hosts.conf"));
  const run = (p: string) => { const r = spawnSync("bash", [impact, "--main", main, "--capability", "hosts", p], { encoding: "utf8", env: cleanEnv() }); return { code: r.status, out: JSON.parse(r.stdout || "{}") }; };
  const wf = run(".github/workflows/kaal-hosts.yml");
  assert.equal(wf.code, 0); assert.equal(wf.out.impact, true);
  const other = run("README.md");
  assert.equal(other.code, 0); assert.equal(other.out.impact, false);
});
