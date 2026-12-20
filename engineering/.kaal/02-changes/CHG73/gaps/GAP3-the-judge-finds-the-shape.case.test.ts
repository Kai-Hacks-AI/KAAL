/*---
id: TC769
guid: 87fef528-59b1-4e30-9fee-7976581b42d9
verifies: [e882a758-03b7-4aa3-9a94-e6111f16564c]
---*/
// Change Case of CHG73: it dies with the Change. It runs the real judge (.github/scripts/judge-workflows.sh) in a root that holds the standard, the source kaal-hosts.yml and the conf source installed as they will be.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

const wfs = new URL("../../../../13-source/github/workflows/", import.meta.url).pathname;
const cfg = new URL("../../../../13-source/github/config/", import.meta.url).pathname;
const judge = new URL("../../../../../.github/scripts/judge-workflows.sh", import.meta.url).pathname;
const cleanEnv = () => { const e = { ...process.env }; delete e.NODE_TEST_CONTEXT; return e; };

test("GAP3: the judge reports no conf finding and no item 2-4, 6-9 finding for HOSTS; the self test and prepare rows keep their names", () => {
  const d = mkdtempSync(join(tmpdir(), "chg73-"));
  mkdirSync(join(d, ".github/workflows"), { recursive: true }); mkdirSync(join(d, ".github/.kaal/config"), { recursive: true });
  mkdirSync(join(d, "engineering/13-source/github/workflows"), { recursive: true }); mkdirSync(join(d, "engineering/.kaal/config"), { recursive: true }); mkdirSync(join(d, "packages/kaal-hosts"), { recursive: true });
  copyFileSync(wfs + "standard.md", join(d, "engineering/13-source/github/workflows/standard.md"));
  copyFileSync(wfs + "kaal-hosts.yml", join(d, ".github/workflows/kaal-hosts.yml"));
  assert.ok(existsSync(cfg + "hosts.github.conf"), "the conf source exists");
  copyFileSync(cfg + "hosts.github.conf", join(d, ".github/.kaal/config/hosts.conf"));
  writeFileSync(join(d, "engineering/.kaal/config/engineering.conf"), "workflows = \n");
  const r = spawnSync("bash", [judge, d], { encoding: "utf8", env: cleanEnv() });
  let result: any = null; try { result = JSON.parse(r.stdout); } catch { /* no result */ }
  assert.ok(result, "the judge answered: " + r.stderr.slice(0, 200));
  const mine = (result.findings ?? []).filter((f: any) => (f.capability === "kaal-hosts" || String(f.where?.file ?? "").endsWith("kaal-hosts.yml") || f.workflow === "kaal-hosts.yml") && f.verdict !== "PASS" && f.item !== 11 && f.item !== 13);
  assert.deepEqual(mine.map((f: any) => f.rule + " item " + f.item + ": " + f.reason), []);
  const text = readFileSync(wfs + "kaal-hosts.yml", "utf8");
  for (const name of ["prepare hosts", "verify OS (Linux)", "verify OS (Windows)", "verify OS (macOS)", "verify GitHub (fake)", "identify hosts impact", "verify hosts standard", "open hosts releases", "open hosts changes"]) assert.ok(text.includes("name: " + name), "row " + name);
});
