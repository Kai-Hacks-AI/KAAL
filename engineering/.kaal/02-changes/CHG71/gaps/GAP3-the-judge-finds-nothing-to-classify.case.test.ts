/*---
id: TC765
guid: b0f9d12b-7210-43d5-972e-f885ab925227
verifies: [7109f664-6d3a-4a73-8c1b-c96972fc3d39]
---*/
// Change Case of CHG71: it dies with the Change. It runs the real judge (.github/scripts/judge-workflows.sh) in a root that holds the standard and the source workflow installed as it is; nothing of the repository is changed.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

const here = new URL("../../../../13-source/github/workflows/", import.meta.url).pathname;
const judge = new URL("../../../../../.github/scripts/judge-workflows.sh", import.meta.url).pathname;
const cleanEnv = () => { const e = { ...process.env }; delete e.NODE_TEST_CONTEXT; return e; };

test("GAP3: the judge reports no item 5 finding of any verdict for the source kaal-publishing.yml", () => {
  const d = mkdtempSync(join(tmpdir(), "chg71-"));
  mkdirSync(join(d, ".github/workflows"), { recursive: true }); mkdirSync(join(d, "engineering/13-source/github/workflows"), { recursive: true }); mkdirSync(join(d, "engineering/.kaal/config"), { recursive: true });
  copyFileSync(here + "standard.md", join(d, "engineering/13-source/github/workflows/standard.md"));
  copyFileSync(here + "kaal-publishing.yml", join(d, ".github/workflows/kaal-publishing.yml"));
  writeFileSync(join(d, "engineering/.kaal/config/engineering.conf"), "workflows = kaal-publishing.yml\n");
  const r = spawnSync("bash", [judge, d], { encoding: "utf8", env: cleanEnv() });
  let result: any = null; try { result = JSON.parse(r.stdout); } catch { /* no result */ }
  assert.ok(result, "the judge answered: " + r.stderr.slice(0, 200));
  const item5 = (result.findings ?? []).filter((f: any) => f.standard?.item === 5 && String(f.where?.file ?? "").endsWith("kaal-publishing.yml"));
  assert.deepEqual(item5.map((f: any) => f.verdict + ": " + f.observed), []);
});
