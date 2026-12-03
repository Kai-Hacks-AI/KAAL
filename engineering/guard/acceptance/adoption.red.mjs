// Guard Cases (guard/T2176 to guard/T2181, guard/T2186, guard/T2187 and guard/T2270 to guard/T2275): `kaal-guard guards` answers, from files and with
// no network, what is delivered, which declarations exist, where each is referenced and what could not be read. RED until the DO.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, describe, it } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";

const PACKAGE = fileURLToPath(new URL("../../../packages/kaal-guard/", import.meta.url));
const BIN = join(PACKAGE, "bin/kaal-guard.mjs");
const SCRIPT = join(PACKAGE, "skills/kaal-guard/scripts/guards.mjs");
const dirs = [];
after(() => dirs.forEach((d) => rmSync(d, { recursive: true, force: true })));

/** A throwaway repository tree: `files` maps a path to its text. */
function tree(files) {
  const root = mkdtempSync(join(tmpdir(), "guard-adoption-"));
  dirs.push(root);
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  }
  return root;
}
const ROOT_JSON = JSON.stringify({ wiring: { workflows: ".github/workflows", rulesets: "rulesets" } });
const DECLARES = (check) => JSON.stringify({ guards: [{ action: "run", check }] });
const WORKFLOW = (check) => `name: Controls\non: push\njobs:\n  controls:\n    runs-on: ubuntu-latest\n    steps:\n      - run: npx --no kaal-guard run --check ${check} --github\n`;

/** Runs `kaal-guard guards`, the network closed by a preload that refuses every socket. */
function guards(root, ...extra) {
  const block = join(root, "..", `block-${process.pid}.cjs`);
  writeFileSync(block, `const net = require("node:net"); net.Socket.prototype.connect = () => { throw new Error("network refused"); };\nrequire("node:dns").lookup = () => { throw new Error("network refused"); };\n`);
  dirs.push(block);
  const { NODE_TEST_CONTEXT, ...env } = process.env;
  const r = spawnSync(process.execPath, ["--require", block, BIN, "guards", root, ...extra], { encoding: "utf8", env });
  let record;
  try { record = JSON.parse(r.stdout); } catch { /* the record stays undefined */ }
  return { ...r, record };
}
const keys = (value) => (value && typeof value === "object" ? Object.entries(value).flatMap(([k, v]) => [k, ...keys(v)]) : []);

describe("guard/T2176: a Controls folder's guard.json is a declaration Guard reads", () => {
  it("guards lists it with its path, and Guard needs no Controls package", () => {
    const root = tree({ "guard.json": ROOT_JSON, "packages/kaal-controls/guard.json": DECLARES("Controls") });
    const r = guards(root);
    assert.equal(r.status, 0, r.stderr);
    assert.ok(r.record?.declarations?.some((d) => d.path === "packages/kaal-controls/guard.json"), "the Controls declaration is not listed");
  });
});

describe("guard/T2177: a Case folder with no declaration above it is listed, not skipped", () => {
  it("lists it under undeclared, with the network refused", () => {
    const root = tree({ "guard.json": ROOT_JSON, "packages/a/guard.json": DECLARES("A"), "packages/a/test/x.test.mjs": "", "packages/b/test/y.test.mjs": "" });
    const r = guards(root);
    assert.equal(r.status, 0, r.stderr);
    assert.deepEqual(r.record?.undeclared, ["packages/b/test"]);
  });
});

describe("guard/T2178: where a declaration is referenced, as found", () => {
  it("names the workflow file and job that run its check, and lists nothing for one no workflow runs", () => {
    const root = tree({
      "guard.json": ROOT_JSON,
      "packages/a/guard.json": DECLARES("Controls"),
      "packages/b/guard.json": DECLARES("Nowhere"),
      ".github/workflows/ci.yml": WORKFLOW("Controls"),
    });
    const r = guards(root);
    const by = Object.fromEntries((r.record?.declarations ?? []).map((d) => [d.path, d.referencedBy]));
    assert.deepEqual(by["packages/a/guard.json"]?.workflows, [{ file: ".github/workflows/ci.yml", job: "controls" }]);
    assert.deepEqual(by["packages/b/guard.json"]?.workflows, []);
    assert.deepEqual(by["packages/b/guard.json"]?.rulesets, []);
  });
});

describe("guard/T2179: what cannot be read is listed, and the record holds no verdict", () => {
  it("lists an unreadable workflow and has no wired, adopted, activated or protected word", () => {
    const root = tree({ "guard.json": ROOT_JSON, "packages/a/guard.json": DECLARES("Controls") });
    mkdirSync(join(root, ".github/workflows/broken.yml"), { recursive: true });
    const r = guards(root);
    assert.deepEqual(r.record?.unreadable, [".github/workflows/broken.yml"]);
    const words = JSON.stringify(r.record ?? {}).toLowerCase() + keys(r.record).join(" ").toLowerCase();
    assert.doesNotMatch(words, /wired|adopted|activated|protected/);
  });
});

describe("guard/T2180: delivered, declared and referenced are separate facts", () => {
  it("a delivered package with no declaration, and a declaration no workflow runs, read differently from a referenced one", () => {
    const none = guards(tree({ "guard.json": ROOT_JSON })).record;
    assert.equal(none?.delivered?.package, "@kaihacksai/kaal-guard");
    assert.deepEqual(none?.declarations, []);
    const declared = guards(tree({ "guard.json": ROOT_JSON, "a/guard.json": DECLARES("X") })).record;
    assert.deepEqual(declared?.declarations?.[0]?.referencedBy?.workflows, []);
    const referenced = guards(tree({ "guard.json": ROOT_JSON, "a/guard.json": DECLARES("X"), ".github/workflows/ci.yml": WORKFLOW("X") })).record;
    assert.equal(referenced?.declarations?.[0]?.referencedBy?.workflows?.length, 1);
  });
});

describe("guard/T2181: one record on every surface", () => {
  it("agent, hook and ci carry the same record, and an unreadable guard.json is exit 2 naming it", () => {
    const root = tree({ "guard.json": ROOT_JSON, "a/guard.json": DECLARES("X") });
    const records = ["agent", "hook", "ci"].map((s) => guards(root, "--surface", s));
    assert.ok(records.every((r) => r.status === 0), records.map((r) => r.stderr).join());
    assert.deepEqual(records[1].record, records[0].record);
    assert.deepEqual(records[2].record, records[0].record);
    const bad = tree({ "guard.json": ROOT_JSON, "a/guard.json": "{ not json" });
    const r = guards(bad);
    assert.equal(r.status, 2);
    assert.match(r.stdout + r.stderr, /a\/guard\.json/);
  });
});

describe("guard/T2186: the answer stays clean and local", () => {
  it("the script exists, imports no Controls or Testing package and no network module", () => {
    assert.ok(existsSync(SCRIPT), "skills/kaal-guard/scripts/guards.mjs does not exist");
    const text = readFileSync(SCRIPT, "utf8");
    assert.doesNotMatch(text, /@kaihacksai\/kaal-(controls|testing)|kaal-controls|kaal-testing/);
    assert.doesNotMatch(text, /node:(http|https|net|dns|tls)|\bfetch\(/);
  });
});

describe("guard/T2187: the record is stable plain data", () => {
  it("has version 1, sorts declarations by path, prints the same bytes twice, and is empty without declarations", () => {
    const root = tree({ "guard.json": ROOT_JSON, "b/guard.json": DECLARES("B"), "a/guard.json": DECLARES("A") });
    const first = guards(root);
    const second = guards(root);
    assert.equal(first.record?.version, 1);
    assert.deepEqual(first.record?.declarations?.map((d) => d.path), ["a/guard.json", "b/guard.json"]);
    assert.equal(first.stdout, second.stdout);
    const empty = guards(tree({ "guard.json": ROOT_JSON }));
    assert.equal(empty.status, 0);
    assert.deepEqual(empty.record?.declarations, []);
    assert.deepEqual(empty.record?.undeclared, []);
    assert.deepEqual(empty.record?.unreadable, []);
  });
});

const STATIONS = (check, stations) => JSON.stringify({ guards: [{ action: "run", check, stations }] });
const ON = (check, trigger, station) => `name: ${check}\non: ${trigger}\njobs:\n  job:\n    runs-on: ubuntu-latest\n    steps:\n      - run: npx --no kaal-guard run --check ${check}${station ? ` --station ${station}` : ""} --github\n`;
const pairs = (list) => (list ?? []).map((p) => `${p.station}/${p.mechanism}`).sort();

describe("guard/T2270: declared pairs are found or listed as not found", () => {
  it("a pair a trigger references is found, one nothing references is in declaredNotFound", () => {
    const root = tree({
      "guard.json": ROOT_JSON,
      "a/guard.json": STATIONS("A", { Integrating: ["ci", "cron"] }),
      ".github/workflows/a.yml": ON("A", "pull_request", "Integrating"),
    });
    const r = guards(root);
    assert.deepEqual(pairs(r.record?.declaredNotFound), ["Integrating/cron"]);
    const found = r.record?.declarations?.[0]?.references?.map((x) => `${x.station}/${x.mechanism}`);
    assert.deepEqual(found, ["Integrating/ci"]);
  });
});

describe("guard/T2271: replay of C249 and C85, the DO merged before the PLAN amendment", () => {
  it("shows (Integrating, queue) as declared and not found when only a pull_request workflow exists", () => {
    const root = tree({
      "guard.json": ROOT_JSON,
      "packages/x/guard.json": STATIONS("case-discipline", { Integrating: ["ci", "queue"] }),
      ".github/workflows/case.yml": ON("case-discipline", "pull_request", "Integrating"),
    });
    const r = guards(root);
    assert.deepEqual(pairs(r.record?.declaredNotFound), ["Integrating/queue"]);
    assert.deepEqual(r.record?.declarations?.[0]?.references?.map((x) => x.mechanism), ["ci"]);
  });
});

describe("guard/T2272: replay of stacked delivery #3731", () => {
  it("lists (Collecting, hook) while no hook is installed, and finds it once a hook runs kaal-guard", () => {
    const files = { "guard.json": ROOT_JSON, "packages/x/guard.json": STATIONS("separate-plan-and-do", { Collecting: ["hook"] }) };
    const before = guards(tree(files)).record;
    assert.deepEqual(pairs(before?.declaredNotFound), ["Collecting/hook"]);
    const after = guards(tree({ ...files, ".git/hooks/pre-push": "#!/bin/sh\nnpx --no kaal-guard run --hook --station Collecting\n" })).record;
    assert.deepEqual(pairs(after?.declaredNotFound), []);
    assert.deepEqual(after?.declarations?.[0]?.references?.map((x) => `${x.station}/${x.mechanism}`), ["Collecting/hook"]);
  });
});

describe("guard/T2273: a reference with no declared pair is listed", () => {
  it("lists an undeclared check and a declared check found at a mechanism it does not list, with no verdict word", () => {
    const root = tree({
      "guard.json": ROOT_JSON,
      "a/guard.json": STATIONS("A", { Integrating: ["ci"] }),
      ".github/workflows/a.yml": ON("A", "schedule:\n    - cron: '0 3 * * *'", "Integrating"),
      ".github/workflows/stray.yml": ON("Stray", "pull_request", "Integrating"),
    });
    const r = guards(root);
    const found = (r.record?.foundNotDeclared ?? []).map((x) => `${x.check}/${x.mechanism}`).sort();
    assert.deepEqual(found, ["A/cron", "Stray/ci"]);
    assert.doesNotMatch(JSON.stringify(r.record ?? {}).toLowerCase() + keys(r.record).join(" ").toLowerCase(), /wired|adopted|activated|protected/);
  });
});

describe("guard/T2274: a station is credited only when the reference establishes it", () => {
  it("the same pull_request workflow serves Collecting and Integrating, and a job with no --station credits nothing", () => {
    const job = (name, station) => `  ${name}:\n    runs-on: ubuntu-latest\n    steps:\n      - run: npx --no kaal-guard run --check Shared${station ? ` --station ${station}` : ""} --github\n`;
    const workflow = `name: Shared\non: pull_request\njobs:\n${job("collect", "Collecting")}${job("integrate", "Integrating")}${job("bare")}`;
    const root = tree({
      "guard.json": ROOT_JSON,
      "a/guard.json": STATIONS("Shared", { Collecting: ["ci"], Integrating: ["ci"], Promoting: ["ci"] }),
      ".github/workflows/shared.yml": workflow,
    });
    const r = guards(root);
    const found = (r.record?.declarations?.[0]?.references ?? []).filter((x) => x.station).map((x) => `${x.station}/${x.mechanism}`).sort();
    assert.deepEqual(found, ["Collecting/ci", "Integrating/ci"]);
    assert.deepEqual(pairs(r.record?.declaredNotFound), ["Promoting/ci"], "an unestablished job must not satisfy Promoting");
    assert.deepEqual((r.record?.stationUnestablished ?? []).map((x) => x.job), ["bare"]);
  });
});

describe("guard/T2275: one answer for agents on three surfaces", () => {
  it("the command, the Skill script and the library function return the same record, and SKILL.md names the command", async () => {
    const root = tree({ "guard.json": ROOT_JSON, "a/guard.json": DECLARES("X"), ".github/workflows/ci.yml": WORKFLOW("X") });
    const command = guards(root).record;
    const { NODE_TEST_CONTEXT, ...env } = process.env;
    const script = JSON.parse(spawnSync(process.execPath, [SCRIPT, root], { encoding: "utf8", env }).stdout || "null");
    assert.ok(command && script, "a surface returned nothing");
    assert.deepEqual(script, command);
    const { guards: fn } = await import(pathToFileURL(SCRIPT).href);
    assert.deepEqual(JSON.parse(JSON.stringify(await fn(root))), command);
    assert.match(readFileSync(join(PACKAGE, "skills/kaal-guard/SKILL.md"), "utf8"), /kaal-guard guards/);
  });
});
