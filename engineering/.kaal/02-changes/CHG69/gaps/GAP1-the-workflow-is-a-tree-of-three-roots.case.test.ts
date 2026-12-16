/*---
id: TC752
guid: 24483997-164b-4e0c-8be0-770921d533f2
verifies: [b9288f18-d633-4a5f-a090-65e3e04cdf75]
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

test("exactly three roots, and every other job needs its root directly", () => {
  const roots = jobs.filter((j) => j.needs.length === 0);
  assert.deepEqual(roots.map((j) => j.name).sort(), ["change engineering", "observe engineering", "plan engineering"], "the roots: " + roots.map((j) => j.name).join(", "));
  const rootIds = new Set(roots.map((j) => j.id));
  for (const j of jobs.filter((x) => x.needs.length > 0)) assert.ok(j.needs.some((n) => rootIds.has(n)), j.name + " needs a root directly");
});
test("the old flat shape is gone", () => {
  for (const n of ["identify engineering impact", "active engineering change", "proto engineering", "verify engineering standard", "verify engineering workflows", "open engineering workflows"]) assert.equal(byName(n), undefined, n + " no longer exists");
});
