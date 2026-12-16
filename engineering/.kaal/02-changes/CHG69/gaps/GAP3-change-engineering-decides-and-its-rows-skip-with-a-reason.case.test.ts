/*---
id: TC754
guid: 7f014c7b-4955-4c11-ab8b-fca14856fc13
verifies: [708f6f6a-2951-4bf6-9125-a4a20a8938ab]
---*/
// Change Test Case of CHG69: it dies with the Change. It reads the source workflow (engineering/13-source/github/workflows/kaal-engineering.yml) as text, with a small reader of its jobs; nothing is run and nothing is faked.
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

const repo = new URL("../../../../../", import.meta.url).pathname.replace(/\/$/, "");
const read = (p: string) => (existsSync(join(repo, p)) ? readFileSync(join(repo, p), "utf8") : "");
const src = read("engineering/13-source/github/workflows/kaal-engineering.yml");
type Job = { id: string; name: string; needs: string[]; cond: string; body: string };
// A small reader of the top-level jobs of a workflow file: id, `name`, `needs` (scalar or list) and `if`, nothing more.
const jobsOf = (text: string): Job[] => {
  const lines = text.split("\n"); const start = lines.findIndex((l) => l === "jobs:"); if (start < 0) return [];
  const out: Job[] = []; let cur: { id: string; ls: string[] } | null = null;
  const flush = () => { if (!cur) return; const b = cur.ls.join("\n");
    const name = (/^    name: (.*)$/m.exec(b)?.[1] ?? "").trim().replace(/^["\x27]|["\x27]$/g, "");
    const nd = /^    needs: (.*)$/m.exec(b)?.[1]; let needs: string[] = [];
    if (nd !== undefined) needs = nd.trim() === "" ? [...b.matchAll(/^      - (\S+)/gm)].map((m) => m[1]) : nd.replace(/[\[\]]/g, "").split(",").map((x) => x.trim()).filter(Boolean);
    out.push({ id: cur.id, name, needs, cond: (/^    if: (.*)$/m.exec(b)?.[1] ?? "").trim(), body: b }); };
  for (const l of lines.slice(start + 1)) { const m = /^  ([A-Za-z0-9_-]+):\s*$/.exec(l); if (m) { flush(); cur = { id: m[1], ls: [] }; } else if (cur) cur.ls.push(l); }
  flush(); return out;
};
const jobs = jobsOf(src); const byName = (n: string) => jobs.find((j) => j.name === n);

test("change engineering exposes the decision outputs and holds the two rows", () => {
  const root = byName("change engineering"); assert.ok(root, "change engineering exists");
  for (const o of ["changed", "judge", "change_runs"]) assert.match(root!.body, new RegExp("^      " + o + ":", "m"), "output " + o);
  for (const n of ["prepare engineering", "verify engineering change"]) { const j = byName(n); assert.ok(j, n + " exists"); assert.ok(j!.needs.includes(root!.id), n + " needs change engineering"); assert.match(j!.cond, new RegExp(root!.id.replace(/-/g, "[-]")), n + " is decided by the outputs of the root"); }
});
test("the rows of the root skip with a reason in the decision", () => {
  const root = byName("change engineering"); assert.ok(root, "change engineering exists");
  assert.match(root!.body, /GITHUB_STEP_SUMMARY/, "it states its decision in a job summary"); assert.match(root!.body, /reason/i, "it names a reason per row");
});
