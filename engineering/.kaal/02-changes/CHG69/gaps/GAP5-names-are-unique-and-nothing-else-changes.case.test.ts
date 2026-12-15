/*---
id: TC756
guid: 65cfd9cd-2905-4df3-8595-de56ec88463c
verifies: [3939943f-d56e-46fa-9d1e-b43e2ae93cd4]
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

const files = () => { const out: { path: string; text: string }[] = []; for (const d of [".github/workflows", "engineering/13-source/github/workflows"]) { const dir = join(repo, d); if (!existsSync(dir)) continue; for (const f of readdirSync(dir)) if (f.endsWith(".yml")) out.push({ path: d + "/" + f, text: readFileSync(join(dir, f), "utf8") }); } return out; };
test("every job name is unique across all workflow files, and the source and wired copy of a file count once", () => {
  const seen = new Map<string, string>();
  for (const f of files().filter((x) => x.path.startsWith("engineering/13-source/") || !existsSync(join(repo, "engineering/13-source/github/workflows/" + x.path.split("/").pop()))) ) for (const j of jobsOf(f.text)) { if (!j.name || /^    uses: /m.test(j.body)) continue; // a caller of a reusable workflow is shown by GitHub as `<caller> / <called>`, so a caller may share the name of its called job
    assert.ok(!seen.has(j.name), "name " + j.name + " in " + f.path + " and in " + seen.get(j.name)); seen.set(j.name, f.path); }
  assert.ok(seen.has("observe engineering workflows"), "the new names exist");
});
test("the artifact and the decision keep their fields", () => {
  assert.match(src, /name: workflow-judgement/); assert.match(src, /if-no-files-found: error/);
});
