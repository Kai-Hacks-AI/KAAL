/*---
id: TC755
guid: ceb9ee7f-452e-4bf9-bef6-aad3887587ae
verifies: [80b8cdf7-88cc-40cb-8785-a27b8ca5fca0]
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

test("observe engineering always runs and does not wait for the change decision", () => {
  const root = byName("observe engineering"); assert.ok(root, "observe engineering exists"); assert.equal(root!.cond, "", "no if: on the root");
  for (const n of ["observe engineering standard", "observe engineering workflows"]) { const j = byName(n); assert.ok(j, n + " exists"); assert.ok(j!.needs.includes(root!.id), n + " needs observe engineering"); assert.ok(!j!.needs.some((x) => byName("change engineering")?.id === x || byName("prepare engineering")?.id === x), n + " does not wait for the change decision"); }
});
test("the workflows row keeps the one value, the judge and the artifact", () => {
  const j = byName("observe engineering workflows"); assert.ok(j, "the row exists");
  assert.match(j!.body, /judge-workflows\.sh/); assert.match(j!.body, /workflow-judgement/); assert.match(j!.body, /upload-artifact/);
});
