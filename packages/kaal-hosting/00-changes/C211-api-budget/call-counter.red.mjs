// hosting/C211 executable drafts (T367 to T370): the calls Hosting makes are counted, and what GitHub said about the budget is kept as a fact.
// RED on `main`: `createCallCounter`, `countedFetch`, `callMeasurements` and `spentBudget` do not exist. They run on a checkout of the C210 collector
// (`classifyPlatformFailure`), where they pass against an implementation. The DO turns them into delivered Cases unchanged
// (`04-test/package-check/call-counter.test.mjs`). Nothing reaches GitHub.
import assert from "node:assert/strict";
import { it } from "node:test";
import * as hosting from "@kaihacksai/kaal-hosting";

const NOW = Date.parse("2026-11-28T12:00:00Z");
const reset = (seconds) => String((NOW + seconds * 1000) / 1000);
const limitHeaders = (resource, limit, remaining, resetIn) => ({ "x-ratelimit-resource": resource, "x-ratelimit-limit": String(limit), "x-ratelimit-remaining": String(remaining), "x-ratelimit-reset": reset(resetIn) });
const sha = "a".repeat(40);

it("hosting/T367: a counter counts each call by the operation it is, with no repository, number, commit or branch in it, and keeps what GitHub last said of each bucket", () => {
  const counter = hosting.createCallCounter();
  assert.deepEqual(counter.snapshot(), { calls: 0, operations: {}, buckets: {} }, "nothing counted is nothing, and no bucket is invented");
  counter.record({ method: "GET", path: "/repos/acme/secret-project/rules/branches/release-2027?per_page=100" });
  counter.record({ method: "get", path: "/repos/acme/other/rules/branches/main", status: 200, headers: limitHeaders("core", 5000, 4990, 3000) });
  counter.record({ method: "POST", path: "/app/installations/99/access_tokens", status: 201, headers: limitHeaders("core", 5000, 4989, 3000) });
  counter.record({ method: "GET", path: `/repos/acme/other/commits/${sha}/check-runs`, status: 200, headers: { "x-ratelimit-resource": "search", "x-ratelimit-remaining": "0" } });
  const seen = counter.snapshot();
  assert.equal(seen.calls, 4);
  assert.deepEqual(seen.operations, {
    "GET /repos/{owner}/{repo}/rules/branches/{branch}": 2,
    "POST /app/installations/{id}/access_tokens": 1,
    "GET /repos/{owner}/{repo}/commits/{sha}/check-runs": 1,
  });
  assert.equal(JSON.stringify(seen).includes("secret-project") || JSON.stringify(seen).includes("acme") || JSON.stringify(seen).includes(sha) || JSON.stringify(seen).includes("release-2027") || JSON.stringify(seen).includes("per_page"), false);
  // The last word of GitHub on a bucket, with only what its headers said.
  assert.deepEqual(seen.buckets.core, { limit: 5000, remaining: 4989, resetAt: new Date(NOW + 3_000_000).toISOString().replace(/\.\d+Z$/, "Z") });
  assert.deepEqual(seen.buckets.search, { remaining: 0 });
  assert.equal(Object.isFrozen(seen) && Object.isFrozen(seen.operations) && Object.isFrozen(seen.buckets.core), true);
  // A snapshot is a copy: counting on does not change one already taken.
  counter.record({ method: "GET", path: "/user" });
  assert.equal(seen.calls, 4);
  // A header that is not a whole number, or a bucket that is not a plain name, is not kept as a figure or a name.
  const odd = hosting.createCallCounter();
  odd.record({ method: "GET", path: "/x", status: 200, headers: { "x-ratelimit-resource": "ghs_TOKENVALUE0123456789", "x-ratelimit-limit": "lots", "x-ratelimit-remaining": "12" } });
  assert.deepEqual(odd.snapshot().buckets, { unknown: { remaining: 12 } });
  assert.equal(JSON.stringify(odd.snapshot()).includes("ghs_"), false);
});

it("hosting/T368: the measures are those of the reporting, only what was measured, and a measure that was not made is absent, never zero", () => {
  const empty = hosting.createCallCounter();
  assert.deepEqual(hosting.callMeasurements(empty.snapshot(), { now: NOW }), {}, "nothing counted: no measure at all, not zeros");
  const counter = hosting.createCallCounter();
  counter.record({ method: "GET", path: "/repos/o/r/rules/branches/main" });
  assert.deepEqual(hosting.callMeasurements(counter.snapshot(), { now: NOW }), { "platform-calls": 1, "platform-calls-GET /repos/{owner}/{repo}/rules/branches/{branch}": 1 }, "calls with no budget header: the budget measures are absent");
  counter.record({ method: "GET", path: "/repos/o/r/rules/branches/main", status: 200, headers: limitHeaders("core", 1000, 900, 600) });
  counter.record({ method: "POST", path: "/repos/o/r/check-runs", status: 201, headers: limitHeaders("core", 5000, 4000, 1800) });
  counter.record({ method: "GET", path: "/search/code", status: 200, headers: limitHeaders("search", 30, 25, 40) });
  const m = hosting.callMeasurements(counter.snapshot(), { now: NOW });
  assert.equal(m["platform-calls"], 4);
  assert.equal(m["platform-calls-GET /repos/{owner}/{repo}/rules/branches/{branch}"], 2);
  assert.equal(m["platform-calls-POST /repos/{owner}/{repo}/check-runs"], 1);
  // One measure of the budget: of the bucket with the fewest calls left, the one that would run out first.
  assert.equal(m["platform-budget-remaining"], 25);
  assert.equal(m["platform-budget-limit"], 30);
  assert.equal(m["platform-budget-reset-in"], 40);
  // After the reset time, what was left is not known any more: the budget measures are dropped, not shown stale or as zero.
  const later = hosting.callMeasurements(counter.snapshot(), { now: NOW + 3_600_000 });
  assert.equal(later["platform-calls"], 4);
  for (const key of ["platform-budget-remaining", "platform-budget-limit", "platform-budget-reset-in"]) assert.equal(key in later, false, `${key} is unknown after the reset`);
  // Every value is a whole number of calls or seconds.
  for (const value of Object.values(m)) assert.equal(Number.isInteger(value) && value >= 0, true);
});

it("hosting/T369: a budget GitHub last said was none left is handed over as it is, for the failure to rest on, and nothing is said when it is not known, not spent or already reset", () => {
  const counter = hosting.createCallCounter();
  counter.record({ method: "GET", path: "/a", status: 403, headers: limitHeaders("core", 1000, 0, 120) });
  counter.record({ method: "GET", path: "/b", status: 200, headers: limitHeaders("search", 30, 3, 20) });
  const seen = counter.snapshot();
  const spent = hosting.spentBudget(seen, "core", { now: NOW });
  assert.deepEqual(spent, { bucket: "core", remaining: 0, limit: 1000, resetAt: new Date(NOW + 120_000).toISOString().replace(/\.\d+Z$/, "Z") });
  assert.equal(hosting.spentBudget(seen, "search", { now: NOW }), undefined, "some left: not spent");
  assert.equal(hosting.spentBudget(seen, "graphql", { now: NOW }), undefined, "never seen: not known, and not guessed spent");
  assert.equal(hosting.spentBudget(seen, "core", { now: NOW + 121_000 }), undefined, "the reset has come: the budget is whole again as far as anyone knows");
  // It is exactly what the failure takes: a text that claims a setting is not believed when the same bucket was spent.
  const f = hosting.classifyPlatformFailure({ text: "Dependency graph is not supported on this repository", bucket: "core", budget: spent }, { asked: "check the dependencies of a change", place: "dependency review" });
  assert.equal(f.kind, "rate-limited");
  assert.equal(f.basis, "budget");
  // The counter refuses nothing and decides nothing: a spent budget changes no call the counter carries.
  assert.equal(typeof counter.refuse, "undefined");
});

it("hosting/T370: a fetch that counts returns GitHub's answer and errors untouched, counts a lost connection, and holds nothing of the request but its operation", async () => {
  const counter = hosting.createCallCounter();
  const real = async (url, init = {}) => {
    const path = new URL(url).pathname;
    if (path === "/boom") throw new Error("socket hang up");
    return new Response(JSON.stringify({ path, token: "ghs_RESPONSEBODYTOKEN0123456789" }), { status: path === "/limited" ? 403 : 200, headers: path === "/limited" ? limitHeaders("core", 5000, 0, 60) : limitHeaders("core", 5000, 4000, 60) });
  };
  const fetch = hosting.countedFetch(real, counter);
  const ok = await fetch("https://api.github.com/repos/acme/secret-project/rules/branches/main?access_token=ghs_QUERYTOKEN0123456789", { method: "GET", headers: { authorization: "Bearer ghs_REQUESTTOKEN0123456789" } });
  assert.equal(ok.status, 200);
  assert.deepEqual(await ok.json(), { path: "/repos/acme/secret-project/rules/branches/main", token: "ghs_RESPONSEBODYTOKEN0123456789" }, "the body is still there to read, and is the caller's");
  const refused = await fetch("https://api.github.com/limited", { method: "POST", body: JSON.stringify({ secret: "ghs_BODYTOKEN0123456789" }) });
  assert.equal(refused.status, 403);
  await assert.rejects(() => fetch("https://api.github.com/boom"), /socket hang up/, "the error is the caller's, as it was");
  const seen = counter.snapshot();
  assert.equal(seen.calls, 3, "a lost connection is a call too");
  assert.deepEqual(seen.operations, { "GET /repos/{owner}/{repo}/rules/branches/{branch}": 1, "POST /limited": 1, "GET /boom": 1 });
  assert.equal(/ghs_|acme|secret-project|access_token|Bearer/.test(JSON.stringify(seen)), false, "no header, query, body, name or token is kept");
  assert.equal(seen.buckets.core.remaining, 0, "the last answer is the last word");
  assert.equal(hosting.spentBudget(seen, "core", { now: NOW })?.bucket, "core", "what the counter saw is what the budget fact rests on");
});
