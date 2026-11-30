// hosting/C212 executable drafts (T372 to T375): which abilities each of the three Apps may hold, and the Dispatcher enabling auto-merge as itself.
// RED on `main`: `APP_ROLES`, `checkAppRole`, the ability `enable-auto-merge` and `enableAutoMerge` do not exist, and a GraphQL error is no failure
// kind. They use the App fixtures of hosting/C114 and run on the C210 collector (`classifyPlatformFailure`), where they pass against an
// implementation. The DO turns them into delivered Cases unchanged (`04-test/package-check/app-authority.test.mjs`). Nothing reaches GitHub.
import assert from "node:assert/strict";
import { it } from "node:test";
import * as hosting from "@kaihacksai/kaal-hosting";
import { DISPATCHER, granted } from "../../04-test/package-check/app-fixtures.mjs";

const HEAD = "3".repeat(40);
const MERGER = { ...DISPATCHER, abilities: ["read-contents", "read-pull-requests", "raise-pull-requests", "enable-auto-merge"] };
const WORLD = {
  declarations: [{ path: "packages/kaal-release/13-source/github-apps/dispatcher.json", declaration: MERGER }],
  installPermissions: { metadata: "read", contents: "read", pull_requests: "write" },
};
const open = (extra = {}) => ({ number: 7, state: "open", draft: false, node_id: "PR_node7", head: { sha: HEAD }, ...extra });
const enabled = (extra = {}) => ({ data: { enablePullRequestAutoMerge: { pullRequest: { number: 7, autoMergeRequest: { mergeMethod: "SQUASH", enabledBy: { login: "kaal-dispatcher[bot]" } } } } }, ...extra });
const route = ({ pr = open(), graphql = () => ({ status: 200, json: enabled() }), prStatus = 200 } = {}) => (r) => {
  if (r.method === "GET" && r.path === "/repos/o/r/pulls/7") return { status: prStatus, json: prStatus === 200 ? pr : { message: "Not Found" } };
  if (r.method === "POST" && r.path === "/graphql") return graphql(r);
  return { status: 404, json: { message: "Not Found" } };
};
const ABILITIES = ["read-contents", "enable-auto-merge"];
const request = { revision: HEAD, method: "squash" };
const prepared = async (world = route(), abilities = ABILITIES) => {
  const { grant, api } = await granted(abilities, world, WORLD);
  const mark = api.mark();
  return { grant, api, mark, run: (req = request, extra = {}) => hosting.enableAutoMerge("o/r", 7, req, { grant, fetch: api.fetch, api: api.api, ...extra }) };
};
const declared = (app, abilities) => ({ app, name: `KAAL ${app}`, owner: "kaal-x", purpose: "p", appId: "1", abilities });

it("hosting/T372: the standard says which abilities each of the three Apps may hold: a declaration is checked against its role and a finding names what is not allowed", () => {
  assert.deepEqual(Object.keys(hosting.APP_ROLES).sort(), ["approver", "dispatcher", "inspector"]);
  assert.equal(Object.isFrozen(hosting.APP_ROLES) && Object.isFrozen(hosting.APP_ROLES.approver), true);
  assert.deepEqual(hosting.checkAppRole(declared("approver", ["read-contents", "read-pull-requests", "approve-pull-requests"])), { ok: true, findings: [] });
  assert.deepEqual(hosting.checkAppRole(declared("inspector", ["read-contents", "read-checks", "post-checks"])), { ok: true, findings: [] });
  assert.deepEqual(hosting.checkAppRole(declared("dispatcher", ["read-contents", "read-pull-requests", "raise-pull-requests", "enable-auto-merge"])), { ok: true, findings: [] });
  // What a role may not hold is named, in the order declared; nothing throws.
  assert.deepEqual(hosting.checkAppRole(declared("approver", ["read-contents", "raise-pull-requests", "post-checks"])), { ok: false, findings: ["the approver may not hold raise-pull-requests", "the approver may not hold post-checks"] });
  assert.deepEqual(hosting.checkAppRole(declared("inspector", ["read-contents", "approve-pull-requests"])).findings, ["the inspector may not hold approve-pull-requests"]);
  assert.deepEqual(hosting.checkAppRole(declared("dispatcher", ["read-contents", "approve-pull-requests", "post-checks"])).findings, ["the dispatcher may not hold approve-pull-requests", "the dispatcher may not hold post-checks"]);
  // A name that is not one of the three is not a role, whatever it holds; a name from the prototype is not one either.
  for (const app of ["reviewer", "constructor", "__proto__", "toString"]) assert.equal(hosting.checkAppRole(declared(app, ["read-contents"])).ok, false, `${app} is no role`);
  assert.match(hosting.checkAppRole(declared("reviewer", ["read-contents"])).findings[0], /not one of the three Apps/);
  // The table is a standard, not an enforcement: reading or minting with a declaration that is outside it still works as it did.
  assert.doesNotThrow(() => hosting.renderAppManifest(declared("approver", ["read-contents", "post-checks"])));
});

it("hosting/T373: the ability enable-auto-merge is a pull-request write and never travels with approving; the Dispatcher holds it beside raising", async () => {
  assert.doesNotThrow(() => hosting.renderAppManifest(MERGER));
  const manifest = JSON.parse(hosting.renderAppManifest(MERGER));
  assert.deepEqual(manifest.default_permissions, { contents: "read", metadata: "read", pull_requests: "write" }, "no permission beyond the pull-request write of raising; contents stay read");
  await assert.rejects(async () => hosting.renderAppManifest(declared("dispatcher", ["read-contents", "enable-auto-merge", "approve-pull-requests"])), (e) => e.code === "INVALID_APP_DECLARATION" && /enable-auto-merge and approve-pull-requests/.test(e.message));
  // A grant holds it only when declared and asked for.
  const { grant } = await granted(ABILITIES, route(), WORLD);
  assert.deepEqual(hosting.grantAbilities(grant), ["read-contents", "enable-auto-merge"]);
  await assert.rejects(() => granted(["read-contents", "post-checks"], route(), WORLD), (e) => e.code === "APP_TOKEN_REFUSED");
});

it("hosting/T374: enableAutoMerge reads the pull request, asks GitHub once at the commit the caller checked, verifies what GitHub enabled and returns a fact Hosting made", async () => {
  const p = await prepared();
  const fact = await p.run();
  assert.deepEqual(fact, { number: 7, revision: HEAD, method: "squash", enabledBy: { login: "kaal-dispatcher[bot]", type: "Bot" } });
  assert.equal(Object.isFrozen(fact), true);
  assert.deepEqual(hosting.factOrigin(fact), { app: "dispatcher", repo: "o/r" });
  const sent = p.api.requests.slice(p.mark);
  assert.deepEqual(sent.map((r) => `${r.method} ${r.path}`), ["GET /repos/o/r/pulls/7", "POST /graphql"], "one read and one ask, no retry");
  assert.match(sent[1].headers.authorization, /^Bearer ghs_GRANT/);
  assert.deepEqual(sent[1].body.variables, { id: "PR_node7", method: "SQUASH", oid: HEAD }, "the commit is in the ask: a later push is not enabled");
  // Nothing is asked of GitHub when the pull request is not what the caller checked.
  for (const [why, pr] of [["a draft", open({ draft: true })], ["closed", open({ state: "closed" })], ["moved on", open({ head: { sha: "4".repeat(40) } })], ["without an id", open({ node_id: undefined })], ["another number", open({ number: 8 })]]) {
    const q = await prepared(route({ pr }));
    await assert.rejects(q.run(), (e) => e.code === "AUTO_MERGE_REFUSED", why);
    assert.deepEqual(q.api.requests.slice(q.mark).map((r) => r.path), ["/repos/o/r/pulls/7"], `${why}: only the read was made`);
  }
  // What GitHub enabled must be what was asked for, as this App.
  for (const [why, body] of [["another method", enabled().data.enablePullRequestAutoMerge.pullRequest.autoMergeRequest.mergeMethod = "MERGE"], ["another App", "x"]]) {
    const wrong = enabled();
    if (why === "another method") wrong.data.enablePullRequestAutoMerge.pullRequest.autoMergeRequest.mergeMethod = "MERGE"; else wrong.data.enablePullRequestAutoMerge.pullRequest.autoMergeRequest.enabledBy.login = "someone";
    const q = await prepared(route({ graphql: () => ({ status: 200, json: wrong }) }));
    await assert.rejects(q.run(), (e) => e.code === "AUTO_MERGE_MISMATCH", why);
  }
  // Authority is the grant's: another ability, a stray key and a caller-named App or token are refused before any call.
  const q = await prepared();
  const raiser = await granted(["read-contents", "raise-pull-requests"], route(), WORLD);
  await assert.rejects(hosting.enableAutoMerge("o/r", 7, request, { grant: raiser.grant, fetch: raiser.api.fetch, api: raiser.api.api }), (e) => e.code === "ABILITY_REFUSED");
  for (const bad of [{ ...request, app: "x" }, { ...request, token: "ghs_X" }, { revision: "abc", method: "squash" }, { revision: HEAD, method: "fast-forward" }]) await assert.rejects(q.run(bad), (e) => e.code === "INVALID_AUTO_MERGE");
  await assert.rejects(q.run(request, { token: "ghs_X" }), (e) => e.code === "INVALID_AUTO_MERGE");
  assert.equal(q.api.requests.length, q.mark, "nothing was sent for any of them");
});

it("hosting/T375: a failure to enable names its kind, whether GitHub answered with a status or with a GraphQL error under 200, and the real answer is readable", async () => {
  const gql = (type, message) => ({ status: 200, json: { errors: [{ type, message }], data: { enablePullRequestAutoMerge: null } } });
  const attempt = async (world) => { const p = await prepared(world); return p.run().then(() => assert.fail("it failed"), (e) => e); };
  // The question the probe answers: a GraphQL FORBIDDEN under 200 is `forbidden`, with GitHub's own words, not a rate limit and not a setting.
  const forbidden = await attempt(route({ graphql: () => gql("FORBIDDEN", "Resource not accessible by integration") }));
  assert.equal(forbidden.code, "AUTO_MERGE_FAILED");
  assert.equal(forbidden.failure.kind, "forbidden");
  assert.equal(forbidden.failure.basis, "answer");
  assert.equal(forbidden.failure.platformMessage, "Resource not accessible by integration");
  assert.equal(forbidden.failure.place, "POST /graphql");
  assert.equal(Object.isFrozen(forbidden.failure), true);
  assert.equal((await attempt(route({ graphql: () => gql("NOT_FOUND", "Could not resolve to a node") }))).failure.kind, "not-found");
  assert.equal((await attempt(route({ graphql: () => gql("UNPROCESSABLE", "Pull request is in clean status") }))).failure.kind, "other");
  const limited = await attempt(route({ graphql: () => ({ status: 200, headers: { "x-ratelimit-resource": "graphql", "x-ratelimit-remaining": "0" }, json: { errors: [{ type: "RATE_LIMITED", message: "API rate limit exceeded" }] } }) }));
  assert.equal(limited.failure.kind, "rate-limited");
  assert.equal(limited.failure.limit.bucket, "graphql");
  // A status answer, a refusal of the read, a lost connection: each carries its failure beside its code.
  const sixOhThree = await attempt(route({ graphql: () => ({ status: 403, headers: { "retry-after": "30" }, json: { message: "You have exceeded a secondary rate limit" } }) }));
  assert.equal(sixOhThree.failure.kind, "rate-limited"); assert.equal(sixOhThree.status, 403);
  const unread = await attempt(route({ prStatus: 404 }));
  assert.equal(unread.code, "AUTO_MERGE_FAILED"); assert.equal(unread.failure.kind, "not-found"); assert.equal(unread.failure.place, "GET /repos/{repo}/pulls/{number}");
  const lost = await attempt(route({ graphql: () => { throw new Error("socket hang up"); } }));
  assert.equal(lost.failure.kind, "network");
  // No token in any of them, and a GraphQL error that carries one has it taken out.
  const echoed = await attempt(route({ graphql: () => gql("FORBIDDEN", "bad ghs_GRANTTOKENVALUE0123456789 here") }));
  assert.equal(/ghs_/.test(JSON.stringify(echoed.failure) + echoed.message), false);
  // A GraphQL answer with no error type does not say what it was, so it is `other`, never a refusal or a limit.
  assert.equal((await attempt(route({ graphql: () => ({ status: 200, json: { errors: [{ message: "Resource not accessible by integration" }] } }) }))).failure.kind, "other");
});
