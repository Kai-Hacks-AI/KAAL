// hosting/C237 (T1941 to T1943): the run reads and the one report issue. Delivered from the drafts of the PLAN (`00-changes/C237-soak-reads/
// soak-reads.red.mjs`), unchanged but for this header. They run against the built package with a fake `gh`; nothing reaches GitHub.
import { test } from "node:test";
import assert from "node:assert/strict";
import * as hosting from "@kaihacksai/kaal-hosting";

const REPO = "o/r";
const ok = (value) => ({ status: 0, stdout: typeof value === "string" ? value : JSON.stringify(value), stderr: "" });
const fail = (stderr) => ({ status: 1, stdout: "", stderr });

/** A fake gh: `routes` maps a prefix of the api path to a function of the whole path; every call is recorded. */
function fake(routes) {
  const calls = [];
  const gh = async (args) => {
    calls.push(args);
    const path = args.find((a, i) => i > 0 && args[i - 1] !== "-X" && !a.startsWith("-") && a !== "api") ?? "";
    const hit = Object.keys(routes).find((prefix) => path.startsWith(prefix));
    return hit ? routes[hit](path, args) : fail("HTTP 404 no route");
  };
  return { gh, calls };
}
const run = (id, extra = {}) => ({ id, head_sha: `sha${id}`, status: "completed", conclusion: "success", created_at: "2026-11-30T01:00:00Z", event: "schedule", pull_requests: [], ...extra });
const page = (rows, total = rows.length) => ok({ total_count: total, workflow_runs: rows });

test("hosting/T1941 listRuns reads to the end, or says partial or unknown", async () => {
  assert.equal(typeof hosting.listRuns, "function");
  const hundred = Array.from({ length: 100 }, (_, i) => run(1000 - i));
  const { gh, calls } = fake({ [`repos/${REPO}/actions/workflows/soak.yml/runs`]: (path) => (path.includes("page=2") ? page([run(5, { conclusion: null, status: "in_progress", pull_requests: [{ number: 7 }] })], 101) : page(hundred, 101)) });
  const result = await hosting.listRuns({ repo: REPO, workflow: "soak.yml", event: "schedule", branch: "main", since: "2026-11-23T00:00:00Z", gh });
  assert.equal(result.read, "complete");
  assert.equal(result.runs.length, 101);
  assert.deepEqual(Object.keys(result.runs[0]).sort(), ["conclusion", "createdAt", "event", "headSha", "id", "pullRequests", "status"]);
  assert.equal(result.runs[100].conclusion, null);
  assert.deepEqual(result.runs[100].pullRequests, [7]);
  const first = calls[0].join(" ");
  assert.match(first, /event=schedule/);
  assert.match(first, /branch=main/);
  assert.match(first, /created=%3E%3D2026-11-23T00%3A00%3A00Z|created=>=2026-11-23T00:00:00Z/);

  const cut = fake({ [`repos/${REPO}/actions/workflows/soak.yml/runs`]: () => page(hundred, 1000) });
  const capped = await hosting.listRuns({ repo: REPO, workflow: "soak.yml", since: "2026-11-23T00:00:00Z", gh: cut.gh });
  assert.equal(capped.read, "partial");
  assert.match(capped.cause, /1000/);

  const later = fake({ [`repos/${REPO}/actions/workflows/soak.yml/runs`]: (path) => (path.includes("page=2") ? fail("HTTP 502") : page(hundred, 150)) });
  const broken = await hosting.listRuns({ repo: REPO, workflow: "soak.yml", since: "2026-11-23T00:00:00Z", gh: later.gh, pauseMs: 0 });
  assert.equal(broken.read, "partial");
  assert.equal(broken.runs.length, 100);

  const none = fake({});
  const unread = await hosting.listRuns({ repo: REPO, workflow: "soak.yml", since: "2026-11-23T00:00:00Z", gh: none.gh, pauseMs: 0 });
  assert.equal(unread.unknown, true);
  assert.equal("runs" in unread, false);
});

test("hosting/T1942 readRunJobs fetches only the named logs and keeps what it could not read apart", async () => {
  assert.equal(typeof hosting.readRunJobs, "function");
  const jobs = [{ id: 11, name: "CTL37", conclusion: "success" }, { id: 12, name: "CTL39", conclusion: "success" }, { id: 13, name: "build", conclusion: "success" }, { id: 14, name: "CTL41", conclusion: "success" }];
  const verdict = "CTL37 PASS preventive applied true\n";
  const { gh, calls } = fake({
    [`repos/${REPO}/actions/runs/9/jobs`]: () => ok({ total_count: 4, jobs }),
    [`repos/${REPO}/actions/jobs/11/logs`]: () => ok(verdict),
    [`repos/${REPO}/actions/jobs/12/logs`]: () => fail("HTTP 410 logs expired"),
    [`repos/${REPO}/actions/jobs/14/logs`]: () => ok("x".repeat(5000)),
  });
  const result = await hosting.readRunJobs({ repo: REPO, runId: 9, jobs: ["CTL37", "CTL39", "CTL41"], maxBytes: 1000, gh });
  assert.equal(calls.length, 4);
  assert.equal(calls.some((c) => c.join(" ").includes("jobs/13/logs")), false);
  const by = Object.fromEntries(result.jobs.map((j) => [j.name, j]));
  assert.deepEqual([by.CTL37.read, by.CTL39.read, by.CTL41.read], ["read", "expired", "too-large"]);
  assert.equal(by.CTL37.log, verdict);
  assert.equal("log" in by.CTL41, false);
  assert.equal(result.jobs.length, 3);

  const refused = fake({ [`repos/${REPO}/actions/runs/9/jobs`]: () => ok({ total_count: 1, jobs: [jobs[0]] }), [`repos/${REPO}/actions/jobs/11/logs`]: () => fail("HTTP 403 forbidden") });
  const denied = await hosting.readRunJobs({ repo: REPO, runId: 9, jobs: ["CTL37"], gh: refused.gh });
  assert.equal(denied.jobs[0].read, "unreadable");

  const nothing = await hosting.readRunJobs({ repo: REPO, runId: 9, gh: fake({}).gh, pauseMs: 0 });
  assert.equal(nothing.unknown, true);
});

test("hosting/T1943 upsertReportIssue keeps one issue and does nothing else", async () => {
  assert.equal(typeof hosting.upsertReportIssue, "function");
  const base = { repo: REPO, title: "SOAK report", marker: "soak", label: "soak-report", body: "night 1" };
  const marked = (body) => `<!-- kaal-report:soak -->\n${body}`;
  const issues = (list) => ok(list);
  const writes = (calls) => calls.filter((c) => c.includes("-X"));

  const none = fake({ [`repos/${REPO}/issues?`]: () => issues([{ number: 4, body: "x", pull_request: {} }]), [`repos/${REPO}/issues`]: () => ok({ number: 12 }) });
  const created = await hosting.upsertReportIssue({ ...base, gh: none.gh });
  assert.deepEqual(created, { action: "created", number: 12 });
  assert.equal(writes(none.calls).length, 1);
  assert.ok(none.calls.flat().includes(marked("night 1")) || none.calls.flat().some((a) => a.includes("kaal-report:soak")));
  assert.match(none.calls[0].join(" "), /labels=soak-report/);

  const same = fake({ [`repos/${REPO}/issues?`]: () => issues([{ number: 12, title: "SOAK report", body: marked("night 1") }]) });
  assert.deepEqual(await hosting.upsertReportIssue({ ...base, gh: same.gh }), { action: "unchanged", number: 12 });
  assert.equal(writes(same.calls).length, 0);

  const edit = fake({ [`repos/${REPO}/issues?`]: () => issues([{ number: 12, title: "SOAK report", body: marked("night 0") }]), [`repos/${REPO}/issues/12`]: () => ok({ number: 12 }) });
  assert.deepEqual(await hosting.upsertReportIssue({ ...base, gh: edit.gh }), { action: "edited", number: 12 });
  assert.equal(writes(edit.calls).length, 1);
  assert.equal(edit.calls.some((c) => /close|comment|lock|assign|DELETE/i.test(c.join(" "))), false);

  const two = fake({ [`repos/${REPO}/issues?`]: () => issues([{ number: 1, body: marked("a") }, { number: 2, body: marked("b") }]) });
  assert.deepEqual(await hosting.upsertReportIssue({ ...base, gh: two.gh }), { action: "refused", reason: "AMBIGUOUS" });
  assert.equal(writes(two.calls).length, 0);

  const big = fake({});
  assert.deepEqual(await hosting.upsertReportIssue({ ...base, body: "x".repeat(60001), gh: big.gh }), { action: "refused", reason: "TOO_LARGE" });
  assert.deepEqual(await hosting.upsertReportIssue({ ...base, marker: "Bad Marker", gh: big.gh }), { action: "refused", reason: "INVALID" });
  assert.equal(big.calls.length, 0);

  const down = fake({ [`repos/${REPO}/issues?`]: () => issues([]), [`repos/${REPO}/issues`]: () => fail("HTTP 422 label does not exist") });
  const failed = await hosting.upsertReportIssue({ ...base, gh: down.gh });
  assert.equal(failed.action, "failed");
  assert.match(failed.cause, /422/);
});
