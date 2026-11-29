// Guard outer acceptance, Engineering part: KAAL as Guard's first consumer. Intent validation T5 [I4],
// Requirements verification T32 [N7] and Architecture conformance T33–T35 and T80 [A11]. Planned in PLAN; DO and CHECK do
// not change it.
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(HERE, "../../..");
const WORKFLOWS = join(REPO, ".github", "workflows");
const FIXTURE = JSON.parse(readFileSync(join(HERE, "fixtures", "check-identities.json"), "utf8"));

const read = (path) => readFileSync(join(REPO, path), "utf8");
const lines = (text) => text.split(/\r?\n/).map((l) => l.trim());

/**
 * The installed files that carry a workflow's identity: the workflow itself and, once a swap has removed it, its declared
 * successor (guard/D20). A workflow with neither fails here: a missing legacy file is accepted only when the successor that
 * preserves its identity is installed, never silently.
 */
function carriers(workflow) {
  const successor = FIXTURE.successors?.[workflow];
  const files = [workflow, successor].filter((f) => f && existsSync(join(WORKFLOWS, f)));
  assert.ok(files.length > 0, `${workflow} is installed neither itself nor as its declared successor ${successor ?? "(none declared)"}`);
  return files;
}

/** The text of one job in a workflow, from its key to the next job's key. */
function job(workflow, key) {
  const text = readFileSync(join(WORKFLOWS, workflow), "utf8");
  const start = text.search(new RegExp(`^  ${key}:\\s*$`, "m"));
  assert.ok(start >= 0, `${workflow} has no job ${key}`);
  const rest = text.slice(start + 1);
  const end = rest.search(/^  [A-Za-z0-9_-]+:\s*$/m);
  return end < 0 ? rest : rest.slice(0, end);
}

/** The KAAL jobs Guard runs, by workflow and job key, and the check each runs. */
const JOBS = [
  ["ci.yml", "hosting"],
  ["ci.yml", "acceptance"],
  ["ci.yml", "lane"],
  ["change-isolation.yml", "change-isolation"],
  ["promotion-source.yml", "promotion-source"],
  ["lineage-synchronization.yml", "lineage-synchronization"],
  ["branching-audit.yml", "audit"],
];

const CONFIG = join(REPO, ".kaal", "config", "guard");

/** One value of guard/F1's subset: a double-quoted or plain string, an integer, a flow list or a flow map. */
function value(text) {
  const t = text.trim();
  if (t.startsWith('"')) return JSON.parse(t);
  if (/^-?\d+$/.test(t)) return Number(t);
  const items = (inner) => (inner.trim() ? inner.split(",").map((x) => x.trim()) : []);
  if (t.startsWith("[") && t.endsWith("]")) return items(t.slice(1, -1)).map(value);
  if (t.startsWith("{") && t.endsWith("}")) return Object.fromEntries(items(t.slice(1, -1)).map((kv) => kv.split(/:\s*/).map((x) => x.trim())).map(([k, v]) => [k.startsWith('"') ? JSON.parse(k) : k, v]));
  return t;
}

/**
 * KAAL's declarations in .kaal/config/guard/, by check name: each file's frontmatter, read as guard/F1's
 * subset. While there is no such directory, the test is blocked here, before its assertions.
 */
function guard() {
  assert.ok(existsSync(CONFIG), "blocked before behavioural assertion: KAAL declares no checks for Guard (.kaal/config/guard/)");
  const checks = {};
  for (const file of readdirSync(CONFIG).filter((f) => f.endsWith(".md")).sort()) {
    const front = /^---\r?\n([\s\S]*?)\r?\n---\r?\n/.exec(readFileSync(join(CONFIG, file), "utf8"));
    assert.ok(front, `${file} has no frontmatter`);
    checks[file.slice(0, -3)] = Object.fromEntries(front[1].split(/\r?\n/).filter(Boolean).map((l) => [l.slice(0, l.indexOf(":")).trim(), value(l.slice(l.indexOf(":") + 1))]));
  }
  return { checks };
}

describe("guard/N7 [guard/I4] KAAL's check identities", () => {
  it("guard/T32 [guard/N7]: every check identity and OS matrix entry on main before migration is still present", () => {
    for (const [workflow, expected] of Object.entries(FIXTURE.workflows)) {
      // A swap moves an identity from its pull_request_target workflow to its plain successor: the line may stand in either.
      const present = carriers(workflow).flatMap((f) => lines(readFileSync(join(WORKFLOWS, f), "utf8")));
      for (const l of expected) assert.ok(present.includes(l), `${workflow} lost: ${l}`);
    }
    const acceptance = lines(job("ci.yml", "acceptance"));
    for (const l of FIXTURE.matrices["ci.yml"].Acceptance) assert.ok(acceptance.includes(l), `Acceptance lost: ${l}`);
  });
});

describe("KAAL's own checks run through Guard", () => {
  it("guard/T33 [guard/A11]: KAAL declares its checks in .kaal/config/guard/, its branching checkers trusted and 4 declared as held", () => {
    const { checks } = guard();
    assert.ok(checks && Object.keys(checks).length > 0);
    const branching = Object.entries(checks).filter(([, c]) => /lineage\.ts/.test(c.command));
    assert.ok(branching.length > 0, "KAAL declares no branching check");
    for (const [name, c] of branching) {
      assert.match(c.trusted ?? "", /engineering\/github\/lineage\.ts$/, `${name} is not run from the target ref`);
      assert.equal(c.outcomes?.["4"], "held", `${name} does not declare 4 as held`);
    }
  });

  it("guard/T80 [guard/F1, guard/A11]: every key in the frontmatter of KAAL's declarations is a string: each outcomes status is double-quoted", () => {
    const dir = join(REPO, ".kaal", "config", "guard");
    const files = readdirSync(dir).filter((f) => f.endsWith(".md"));
    assert.ok(files.length > 0, "KAAL declares no check");
    for (const f of files) {
      const front = /^---\n([\s\S]*?)\n---\n/.exec(read(`.kaal/config/guard/${f}`).replace(/\r\n/g, "\n"));
      assert.ok(front, `${f} has no frontmatter`);
      for (const line of front[1].split("\n").filter((l) => /^outcomes:/.test(l))) {
        const keys = [...line.slice(line.indexOf("{") + 1, line.lastIndexOf("}")).matchAll(/(?:^|,)\s*("[^"]*"|[^:,]+?)\s*:/g)].map((m) => m[1]);
        assert.ok(keys.length > 0, `${f}: outcomes names no status`);
        for (const k of keys) assert.match(k, /^"\d+"$/, `${f}: outcomes key ${k} is not a double-quoted exit status`);
      }
    }
  });

  it("guard/T5 [guard/I4]: the pre-push hook runs the hook checks through Guard", () => {
    // The hook may be split into a dispatcher plus the legacy hook (release/C26).
    const legacy = existsSync(join(REPO, ".githooks/old/pre-push")) ? ".githooks/old/pre-push" : ".githooks/pre-push";
    assert.match(read(legacy), /kaal-guard run --hook/);
  });

  it("guard/T34 [guard/A11]: every Guard-run job keeps its name and runs its check through Guard", () => {
    const { checks } = guard();
    const skipped = [];
    for (const [workflow, key] of JOBS) {
      // A legacy job retired by its swap is skipped by name, and only while its declared successor carries the identity (guard/T32).
      if (!existsSync(join(WORKFLOWS, workflow))) {
        carriers(workflow);
        skipped.push(`${workflow} ${key}`);
        continue;
      }
      const text = job(workflow, key);
      const run = [...text.matchAll(/kaal-guard run --check ("[^"]+"|\S+)/g)].map((m) => m[1].replace(/"/g, ""));
      assert.ok(run.length > 0, `${workflow} ${key} does not run its check through Guard`);
      for (const name of run) if (!name.includes("${{")) assert.ok(checks[name], `${workflow} ${key} runs ${name}, which KAAL does not declare`);
    }
    const retirable = JOBS.filter(([w]) => FIXTURE.successors?.[w]).map(([w, k]) => `${w} ${k}`);
    for (const name of skipped) assert.ok(retirable.includes(name), `${name} is skipped but has no declared successor`);
  });

  it("guard/T35 [guard/A11]: the Guard job checks that the workflow files name a job for every ci check", () => {
    const all = Object.keys(guard().checks);
    assert.ok(all.length > 0);
    const workflows = ["ci.yml", "change-isolation.yml", "promotion-source.yml", "lineage-synchronization.yml", "branching-audit.yml"].flatMap(carriers).map((w) => readFileSync(join(WORKFLOWS, w), "utf8")).join("\n");
    assert.match(workflows, /name: Guard\s*$[\s\S]*?kaal-guard verify/m);
  });
});
