/*---
id: TC753
guid: 63ba86a9-d4df-454d-82d2-bcd9bda2c5c3
verifies: [06968d97-bbab-4834-bcd1-974ba1f08fb8]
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

test("plan engineering always runs and holds the three open rows", () => {
  const root = byName("plan engineering"); assert.ok(root, "plan engineering exists"); assert.equal(root!.cond, "", "no if: on the root");
  for (const n of ["open engineering plans", "open engineering releases", "open engineering changes"]) { const j = byName(n); assert.ok(j, n + " exists"); assert.ok(j!.needs.includes(root!.id), n + " needs plan engineering"); }
});
test("open engineering plans is a placeholder that succeeds and says it waits for PLANS", () => {
  const j = byName("open engineering plans"); assert.ok(j, "the row exists");
  assert.match(j!.body, /waits for PLANS/, "it says it waits for PLANS"); assert.match(j!.body, /outcome: "PASS"|\"outcome\": ?\"PASS\"|outcome.*PASS/, "it reports PASS");
  assert.doesNotMatch(j!.body, /actions\/checkout/, "it reads nothing");
});
