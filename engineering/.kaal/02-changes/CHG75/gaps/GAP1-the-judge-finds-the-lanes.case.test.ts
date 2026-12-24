/*---
id: TC770
guid: 83864fad-b659-4c12-9eca-ae4766ba5cd9
verifies: [75eb815e-0121-4318-8f9e-e8d502d43815]
---*/
// Change Case of CHG75: it dies with the Change. It runs the real judge (.github/scripts/judge-workflows.sh) in a root that holds the standard, the source kaal-hosts.yml and its conf.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

const wfs = new URL("../../../../13-source/github/workflows/", import.meta.url).pathname;
const cfg = new URL("../../../../13-source/github/config/", import.meta.url).pathname;
const judge = new URL("../../../../../.github/scripts/judge-workflows.sh", import.meta.url).pathname;
const cleanEnv = () => { const e = { ...process.env }; delete e.NODE_TEST_CONTEXT; return e; };

test("GAP1: the judge reports no finding for item 11 or items 2-9 of HOSTS, and the row names stay", () => {
  const d = mkdtempSync(join(tmpdir(), "chg75-"));
  for (const p of [".github/workflows", ".github/.kaal/config", "engineering/13-source/github/workflows", "engineering/.kaal/config", "packages/kaal-hosts"]) mkdirSync(join(d, p), { recursive: true });
  copyFileSync(wfs + "standard.md", join(d, "engineering/13-source/github/workflows/standard.md"));
  copyFileSync(wfs + "kaal-hosts.yml", join(d, ".github/workflows/kaal-hosts.yml"));
  copyFileSync(cfg + "hosts.github.conf", join(d, ".github/.kaal/config/hosts.conf"));
  writeFileSync(join(d, "engineering/.kaal/config/engineering.conf"), "workflows = \n");
  const r = spawnSync("bash", [judge, d], { encoding: "utf8", env: cleanEnv() });
  let result: any = null; try { result = JSON.parse(r.stdout); } catch { /* no result */ }
  assert.ok(result, "the judge answered: " + r.stderr.slice(0, 200));
  const mine = (result.findings ?? []).filter((f: any) => (f.workflow === "kaal-hosts.yml" || f.capability === "kaal-hosts" || String(f.where?.file ?? "").endsWith("kaal-hosts.yml")) && f.verdict !== "PASS" && f.item !== 13);
  assert.deepEqual(mine.map((f: any) => f.rule + " item " + f.item + ": " + f.reason), []);
  const text = readFileSync(wfs + "kaal-hosts.yml", "utf8");
  for (const name of ["prepare hosts", "verify hosts standard", "verify OS (Linux)", "verify OS (Windows)", "verify OS (macOS)", "verify GitHub (fake)", "verify hosts (proto)", "verify hosts (latest)", "verify hosts"]) assert.match(text, new RegExp("^    name: " + name.replace(/[()]/g, "\\$&") + "$", "m"), "row " + name);
});
