// hosting/C285 draft Cases T2076 to T2079. RED on main: no `mergedAt`, no `createDraftPullRequest`, no `roles` parameter.
// Delivered by the DO into 04-test/package-check/app-pulls.test.mjs; T2080 (reads the source) into 04-test/engineering-check/plan/app-pulls.test.mjs.
import assert from "node:assert/strict";
import { it } from "node:test";
import * as hosting from "@kaihacksai/kaal-hosting";
import { granted } from "./app-fixtures.mjs";

const SHA = "e".repeat(40);
const REQUEST = { head: "kaal/hosting/x", base: "main", title: "PROMOTION: hosting/C1", body: "## Change\n\nhosting/C1\n" };
const made = (r) => ({ status: 201, json: { number: 9, html_url: "https://example.invalid/pull/9", draft: true, head: { ref: r.body.head, sha: SHA }, base: { ref: r.body.base } } });
const route = (r) => (r.method === "POST" && r.path === "/repos/o/r/pulls" ? made(r) : { status: 404, json: { message: "Not Found" } });

it("hosting/T2076 [hosting/F133]: listPullRequests returns mergedAt as GitHub's string for a merged pull request and null otherwise; merged is unchanged", async () => {
  const pulls = (r) => ({ status: 200, json: [
    { number: 1, title: "a", state: "closed", merged_at: "2026-11-25T10:00:00Z", head: { ref: "h", sha: SHA }, base: { ref: "b" }, body: "" },
    { number: 2, title: "b", state: "closed", merged_at: null, head: { ref: "h", sha: SHA }, base: { ref: "b" }, body: "" },
  ] });
  const { grant, api } = await granted(["read-pull-requests"], pulls);
  const facts = await hosting.listPullRequests("o/r", { state: "closed", base: "b" }, { grant, fetch: api.fetch, api: api.api });
  assert.deepEqual(facts.map((f) => [f.merged, f.mergedAt]), [[true, "2026-11-25T10:00:00Z"], [false, null]]);
});

it("hosting/T2077 [hosting/F134]: createDraftPullRequest sends one POST with draft true and the grant's token, verifies the answer and returns a frozen fact Hosting made", async () => {
  const { grant, api } = await granted(["read-contents", "raise-pull-requests"], route);
  const mark = api.mark();
  const fact = await hosting.createDraftPullRequest("o/r", REQUEST, { grant, fetch: api.fetch, api: api.api });
  const sent = api.requests.slice(mark);
  assert.equal(sent.length, 1);
  assert.deepEqual([sent[0].method, sent[0].path, sent[0].body], ["POST", "/repos/o/r/pulls", { title: REQUEST.title, head: REQUEST.head, base: REQUEST.base, body: REQUEST.body, draft: true }]);
  assert.equal(sent[0].headers.authorization, "Bearer ghs_GRANT");
  assert.deepEqual({ number: fact.number, head: fact.head }, { number: 9, head: { ref: REQUEST.head, sha: SHA } });
  assert.ok(Object.isFrozen(fact));
});

it("hosting/T2078 [hosting/F134]: refusals come before any request, and GitHub's 'already exists' is PULL_REQUEST_EXISTS after exactly one request", async () => {
  const { grant, api } = await granted(["read-contents", "raise-pull-requests"], route);
  const opts = { grant, fetch: api.fetch, api: api.api };
  const before = api.requests.length;
  for (const bad of [{ ...REQUEST, draft: false }, { ...REQUEST, token: "x" }, { ...REQUEST, title: "" }, { ...REQUEST, head: 7 }]) {
    await assert.rejects(hosting.createDraftPullRequest("o/r", bad, opts));
  }
  await assert.rejects(hosting.createDraftPullRequest("o/r", REQUEST, { ...opts, grant: {} }));
  await assert.rejects(hosting.createDraftPullRequest("not a repo", REQUEST, opts));
  assert.equal(api.requests.length, before, "refused before any call");
  const exists = await granted(["read-contents", "raise-pull-requests"], () => ({ status: 422, json: { message: "Validation Failed", errors: [{ message: "A pull request already exists for o:kaal/hosting/x." }] } }));
  const mark = exists.api.mark();
  await assert.rejects(hosting.createDraftPullRequest("o/r", REQUEST, { grant: exists.grant, fetch: exists.api.fetch, api: exists.api.api }), (e) => e.code === "PULL_REQUEST_EXISTS");
  assert.equal(exists.api.requests.length - mark, 1);
  const other = await granted(["read-contents", "raise-pull-requests"], () => ({ status: 422, json: { message: "Validation Failed", errors: [{ message: "No commits between main and kaal/hosting/x" }] } }));
  await assert.rejects(hosting.createDraftPullRequest("o/r", REQUEST, { grant: other.grant, fetch: other.api.fetch, api: other.api.api }), (e) => e.code !== "PULL_REQUEST_EXISTS");
});

it("hosting/T2079 [hosting/F135]: checkAppRole judges against a supplied roles table and not the built-in one, refuses a malformed table, and is unchanged without it", () => {
  const decl = (app, abilities) => ({ app, abilities });
  const roles = { reviewer: ["read-contents", "approve-pull-requests"] };
  assert.deepEqual(hosting.checkAppRole(decl("reviewer", ["read-contents", "approve-pull-requests"]), roles), { ok: true, findings: [] });
  assert.equal(hosting.checkAppRole(decl("approver", ["read-contents"]), roles).ok, false, "a built-in name is not a role of a supplied table that omits it");
  for (const bad of [{ x: ["not-an-ability"] }, { x: "read-contents" }, { x: ["raise-pull-requests", "approve-pull-requests"] }]) {
    assert.throws(() => hosting.checkAppRole(decl("x", []), bad));
  }
  assert.deepEqual(hosting.checkAppRole(decl("dispatcher", ["read-contents", "raise-pull-requests"])), { ok: true, findings: [] }, "without roles: today's answer");
});
