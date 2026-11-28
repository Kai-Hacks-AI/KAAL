// hosting/C210 executable drafts (T360 to T366): one typed platform failure. RED on `main`: `classifyPlatformFailure` does not exist and
// an adapter error carries no `failure`. The adapter Cases use the App fixtures of hosting/C114 and the Case drafts of hosting/C174, so
// they run once those are on `main`. The DO turns them into delivered Cases unchanged (`04-test/package-check/platform-failure.test.mjs`).
// Nothing reaches GitHub.
import assert from "node:assert/strict";
import { it } from "node:test";
import * as hosting from "@kaihacksai/kaal-hosting";
import { DISPATCHER, granted } from "../../04-test/package-check/app-fixtures.mjs";

const ctx = { asked: "read the rules of branch main in o/r", place: "GET /repos/{repo}/rules/branches/{branch}" };
const classify = (answer, extra = {}) => hosting.classifyPlatformFailure(answer, { ...ctx, ...extra });
const KEYS = ["kind", "basis", "asked", "place", "status", "platformMessage", "ambiguous", "limit"];
const LIMIT_KEYS = ["bucket", "remaining", "resetAt", "retryAfterSeconds"];
const DEPENDENCY_REVIEW = "Dependency review is not supported on this repository. Please ensure that Dependency graph is enabled, see https://github.com/o/r/settings/security_analysis";

it("hosting/T360: an API answer is classified by its status and headers into one of the six kinds, and a success is no failure", () => {
  const f = (status, headers = {}, body = { message: "GitHub's words" }) => classify({ status, headers, body });
  const limited = f(403, { "Retry-After": "30", "x-ratelimit-remaining": "0", "x-ratelimit-reset": "1800000600", "x-ratelimit-resource": "core" });
  assert.deepEqual(limited, { kind: "rate-limited", basis: "answer", ...ctx, status: 403, platformMessage: "GitHub's words", limit: { bucket: "core", remaining: 0, resetAt: new Date(1800000600 * 1000).toISOString(), retryAfterSeconds: 30 } });
  assert.equal(Object.isFrozen(limited) && Object.isFrozen(limited.limit), true);
  assert.equal(f(403, { "x-ratelimit-remaining": "0" }).kind, "rate-limited", "a 403 with no requests left is a limit");
  assert.equal(f(429).kind, "rate-limited", "a 429 is a limit even with no header");
  assert.deepEqual(f(429).limit, { bucket: "unknown" }, "what the headers did not say is not invented");
  assert.equal(f(403, { "x-ratelimit-remaining": "17" }).kind, "forbidden", "a 403 with requests left and no retry-after is a refusal");
  assert.equal(f(401).kind, "forbidden");
  assert.equal(f(404).kind, "not-found");
  for (const s of [400, 409, 410, 422, 500, 502, 503]) assert.deepEqual([f(s).kind, f(s).basis, f(s).status], ["other", "answer", s], `HTTP ${s}`);
  assert.deepEqual(classify({ error: new Error("socket closed") }), { kind: "network", basis: "answer", ...ctx });
  for (const s of [200, 201, 204, 301]) assert.equal(classify({ status: s }), undefined, `HTTP ${s} is no failure`);
  assert.equal(classify({}), undefined, "nothing shown, nothing classified");
  for (const bad of [{}, { asked: "", place: "p" }, { asked: "a", place: " " }, { asked: 1, place: "p" }, { place: "p" }]) assert.throws(() => hosting.classifyPlatformFailure({ status: 500 }, bad), TypeError, JSON.stringify(bad));
});

it("hosting/T361: the text of a check that is not an API answer is not taken for a cause: a claim of a setting or a missing object stays ambiguous unless an independent read confirmed it, and only the exhausted budget of the very bucket the call drew on outweighs it (today's Dependency Review)", () => {
  const rate = classify({ text: "API rate limit exceeded for installation. If you reach out to GitHub Support for help" });
  assert.deepEqual([rate.kind, rate.basis, rate.limit.bucket], ["rate-limited", "text", "unknown"], "a limit that says so");
  assert.equal(classify({ text: "You have exceeded a secondary rate limit." }).kind, "rate-limited");
  // The misleading message: it claims a setting; the same check passed on a re-run with nothing changed.
  const asked = { asked: "run Dependency Review at 0b8e39d", place: "workflow job Dependency Review" };
  const claimed = (extra) => hosting.classifyPlatformFailure({ text: DEPENDENCY_REVIEW, ...extra }, asked);
  const exhausted = claimed({ bucket: "installation", budget: { remaining: 0, limit: 5000, resetAt: "2026-11-28T09:00:00.000Z", bucket: "installation" } });
  assert.deepEqual([exhausted.kind, exhausted.basis, exhausted.ambiguous], ["rate-limited", "budget", undefined]);
  assert.deepEqual(exhausted.limit, { bucket: "installation", remaining: 0, resetAt: "2026-11-28T09:00:00.000Z" });
  assert.match(exhausted.platformMessage, /^Dependency review is not supported on this repository/, "what the check said is kept, as said");
  const ambiguous = (why, extra) => {
    const f = claimed(extra);
    assert.deepEqual([f.kind, f.basis, f.ambiguous], ["other", "text", true], why);
    assert.equal(Object.hasOwn(f, "limit"), false, why);
  };
  ambiguous("with no budget reading the claim cannot be told from a limit", {});
  ambiguous("budget left does not make the claim true: a secondary limit or another bucket could have said the same", { bucket: "installation", budget: { remaining: 4800, bucket: "installation" } });
  ambiguous("the budget of another bucket (a person's token, not the workflow token's) says nothing about this call", { bucket: "installation", budget: { remaining: 0, bucket: "personal" } });
  ambiguous("a budget that names no bucket is not this call's", { bucket: "installation", budget: { remaining: 0 } });
  ambiguous("a call that names no bucket is matched by no budget", { budget: { remaining: 0, bucket: "installation" } });
  ambiguous("neither names a bucket: nothing says they are the same", { budget: { remaining: 0 } });
  // Only an independent read of the very setting or object confirms what a text claims.
  const confirmed = claimed({ corroboration: { confirms: "setting", status: 200 } });
  assert.deepEqual([confirmed.kind, confirmed.basis, confirmed.ambiguous], ["setting", "corroborated", undefined]);
  assert.equal(confirmed.platformMessage, claimed({}).platformMessage, "the claim stays as the platform said it");
  ambiguous("a read that confirms another claim", { corroboration: { confirms: "not-found", status: 404 } });
  ambiguous("a read of the setting that failed", { corroboration: { confirms: "setting", status: 403 } });
  ambiguous("a read that is not a confirmation", { corroboration: { confirms: "setting", status: 404 } });
  // A claim of a missing object is read the same way.
  const missing = (extra) => hosting.classifyPlatformFailure({ text: "Resource not found", ...extra }, asked);
  assert.equal(missing({}).ambiguous, true);
  assert.equal(missing({ bucket: "core", budget: { remaining: 100, bucket: "core" } }).ambiguous, true);
  assert.deepEqual([missing({ bucket: "core", budget: { remaining: 0, bucket: "core" } }).kind, missing({ bucket: "core", budget: { remaining: 0, bucket: "core" } }).basis], ["rate-limited", "budget"]);
  assert.deepEqual([missing({ corroboration: { confirms: "not-found", status: 404 } }).kind, missing({ corroboration: { confirms: "not-found", status: 404 } }).basis], ["not-found", "corroborated"]);
  // A check's own finding is its verdict, not a platform failure.
  for (const finding of ["Found 2 vulnerable packages: lodash 4.17.20 (high)", "3 tests failed", ""]) assert.equal(hosting.classifyPlatformFailure({ text: finding, bucket: "core", budget: { remaining: 0, bucket: "core" } }, asked), undefined, finding);
});

it("hosting/T362: a failure holds only its own fields, no header, no token, no key and no address, and the platform's message is its words only, with credentials taken out", () => {
  const token = "ghs_GRANTTOKENVALUE0123456789";
  const dirty = `Bad credentials ${token} and github_pat_11ABCDEFGH0123456789abcd and ghp_abcdefghijklmnopqrstuv, Bearer abc.def-ghi\n-----BEGIN RSA PRIVATE KEY-----\nMIIE\n-----END RSA PRIVATE KEY-----\nsecond line`;
  const f = classify({ status: 401, headers: { authorization: "Bearer zzz", "set-cookie": "s=1", "x-ratelimit-remaining": "9", "x-github-request-id": "ABCD:1" }, body: { message: dirty, documentation_url: "https://docs.github.com/x", errors: [{ token }] } }, { secrets: [token] });
  assert.deepEqual(Object.keys(f).filter((k) => !KEYS.includes(k)), [], "only the declared fields");
  const text = JSON.stringify(f);
  for (const leak of [token, "github_pat_", "ghp_", "Bearer", "PRIVATE KEY", "MIIE", "set-cookie", "authorization", "x-github-request-id", "documentation_url", "https://docs.github.com", "second line"]) assert.equal(text.includes(leak), false, `no ${leak}`);
  assert.match(f.platformMessage, /^Bad credentials \[removed\] and \[removed\] and \[removed\], \[removed\]$/);
  assert.equal(classify({ status: 500, body: { message: "x".repeat(2000) } }).platformMessage.length, 501, "a long message is cut");
  assert.equal(Object.hasOwn(classify({ status: 500, body: { message: "   " } }), "platformMessage"), false, "an empty message is none");
  assert.equal(Object.hasOwn(classify({ status: 500, body: "not an object" }), "platformMessage"), false, "only the message field of the body is read");
  const lim = classify({ status: 429, headers: { "retry-after": "soon", "x-ratelimit-reset": "tomorrow", "x-ratelimit-remaining": "-3" } });
  assert.deepEqual(lim.limit, { bucket: "unknown" }, "a figure that is not a whole number is not kept");
  assert.deepEqual(Object.keys(classify({ status: 429, headers: { "retry-after": "5", "x-ratelimit-remaining": "0", "x-ratelimit-reset": "1800000000", "x-ratelimit-resource": "search" } }).limit).sort(), [...LIMIT_KEYS].sort());
});

it("hosting/T363: every failed adapter call carries the typed failure beside its code, status and headers, and no token appears in it", async () => {
  const APPROVER = { ...DISPATCHER, app: "approver", name: "KAAL Approver", owner: "kaal-review", appId: "5953433", abilities: ["read-contents", "read-pull-requests", "approve-pull-requests"] };
  const WORLD = { declarations: [{ path: "packages/kaal-review/13-source/github-apps/approver.json", declaration: APPROVER }], appId: "5953433", slug: "kaal-approver", installPermissions: { metadata: "read", contents: "read", pull_requests: "write" } };
  const ID = { app: "approver", appId: "5953433" };
  const HEAD = "2".repeat(40);
  const limited = { status: 403, json: { message: "API rate limit exceeded for installation ghs_GRANT" }, headers: { "Retry-After": "30", "x-ratelimit-remaining": "0" } };
  const as = async (abilities, world, call) => {
    const { grant, api } = await granted(abilities, world, WORLD, ID);
    const opts = { grant, fetch: api.fetch, api: api.api };
    return call(opts, api);
  };
  const seen = (e, code, kind) => {
    assert.equal(e.code, code);
    assert.equal(e.failure.kind, kind);
    assert.equal(Object.isFrozen(e.failure), true);
    assert.doesNotMatch(JSON.stringify(e.failure) + e.message, /ghs_/);
    return true;
  };
  await as(["read-contents", "approve-pull-requests"], () => limited, (o) => assert.rejects(hosting.postReview("o/r", 7, { revision: HEAD, event: "APPROVE" }, o), (e) => {
    seen(e, "REVIEW_FAILED", "rate-limited");
    assert.equal(e.status, 403); assert.equal(e.headers["retry-after"], "30", "status and headers are kept as before");
    assert.deepEqual(e.failure.limit, { bucket: "unknown", remaining: 0, retryAfterSeconds: 30 });
    assert.match(e.failure.asked, /pull request 7 in o\/r/);
    assert.equal(e.failure.place, "POST /repos/{repo}/pulls/{number}/reviews");
    return true;
  }));
  await as(["read-contents", "approve-pull-requests"], () => ({ status: 422, json: { message: "Can not approve your own pull request" } }), (o) => assert.rejects(hosting.postReview("o/r", 7, { revision: HEAD, event: "APPROVE" }, o), (e) => seen(e, "REVIEW_FAILED", "other") && e.failure.platformMessage === "Can not approve your own pull request"));
  await as(["read-contents", "approve-pull-requests"], () => { throw new Error("socket closed ghs_GRANT"); }, (o) => assert.rejects(hosting.postReview("o/r", 7, { revision: HEAD, event: "APPROVE" }, o), (e) => seen(e, "REVIEW_FAILED", "network")));
  // The reads keep what they never kept: GitHub's status and headers, and the typed failure.
  await as(["read-contents", "read-pull-requests"], () => limited, (o) => assert.rejects(hosting.listReviews("o/r", 7, o), (e) => seen(e, "READ_FAILED", "rate-limited") && e.status === 403 && e.headers["retry-after"] === "30"));
  await as(["read-contents", "read-pull-requests"], () => ({ status: 404, json: { message: "Not Found" } }), (o) => assert.rejects(hosting.listReviews("o/r", 7, o), (e) => seen(e, "READ_FAILED", "not-found") && e.status === 404));
  await as(["read-contents", "read-pull-requests"], () => { throw new Error("offline"); }, (o) => assert.rejects(hosting.listReviews("o/r", 7, o), (e) => seen(e, "READ_FAILED", "network") && e.status === undefined));
  // An answer of the wrong shape is still a named failure, and is not a platform failure.
  await as(["read-contents", "read-pull-requests"], () => ({ status: 200, json: { not: "a list" } }), (o) => assert.rejects(hosting.listReviews("o/r", 7, o), (e) => e.code === "READ_FAILED" && e.failure === undefined));
});

it("hosting/T364: the calls that mint a token carry the typed failure too, with status and headers, and no key, JWT or token appears in it", async () => {
  const attempt = async (status, headers = {}, message = "no") => {
    const { keys, appWorld } = await import("../../04-test/package-check/app-fixtures.mjs");
    const { privateKey: key, verify: ok } = keys();
    const inner = appWorld({ verify: ok });
    const fetch = async (url, init = {}) => {
      const path = new URL(url).pathname;
      if (typeof status === "function") return status(url, init, inner);
      if ((init.method ?? "GET") === "POST" && path === "/app/installations/99/access_tokens") return new Response(JSON.stringify({ message }), { status, headers });
      return inner.fetch(url, init);
    };
    return hosting.mintToken({ app: "dispatcher", appId: "12345", privateKey: key, repo: "o/r", abilities: ["read-contents"] }, { fetch, api: inner.api, now: () => 1_800_000_000_000 }).then(() => assert.fail("a refused mint is not a grant"), (e) => ({ e, key }));
  };
  const seen = ({ e, key }, kind) => {
    assert.equal(e.code, "APP_TOKEN_FAILED");
    assert.equal(e.failure.kind, kind);
    assert.equal(Object.isFrozen(e.failure), true);
    assert.doesNotMatch(JSON.stringify(e.failure) + e.message + JSON.stringify(e.headers ?? {}), /PRIVATE KEY|ghs_|eyJ/, "no key, token or JWT");
    assert.equal(JSON.stringify(e.failure).includes(key.split("\n")[1] ?? "-"), false);
    return e;
  };
  const limited = seen(await attempt(403, { "retry-after": "60", "x-ratelimit-remaining": "0" }, "API rate limit exceeded for installation"), "rate-limited");
  assert.equal(limited.status, 403); assert.deepEqual(limited.failure.limit, { bucket: "unknown", remaining: 0, retryAfterSeconds: 60 });
  assert.match(limited.failure.asked, /token of the App on o\/r/);
  assert.equal(limited.failure.place, "POST /app/installations/{id}/access_tokens", "the installation's number is not part of the place");
  const server = seen(await attempt(503, {}, "Service Unavailable"), "other");
  assert.equal(server.status, 503); assert.equal(server.failure.platformMessage, "Service Unavailable");
  seen(await attempt(() => { throw new Error("socket hang up"); }), "network");
  const echoed = seen(await attempt(500, {}, "Bad token eyJhbGciOiJSUzI1NiJ9.eyJpc3MiOiIxMjM0NSJ9.c2lnbmF0dXJl and ghs_BOOTSTRAPTOKENVALUE0123456789"), "other");
  assert.equal(echoed.failure.platformMessage, "Bad token [removed] and [removed]");
  // The key and installation failures keep their own codes and are not platform failures of a token call.
  const rejected = await attempt((url, init, inner) => (new URL(url).pathname === "/repos/o/r/installation" ? new Response("{}", { status: 401 }) : inner.fetch(url, init)));
  assert.equal(rejected.e.code, "APP_KEY_REJECTED");
  assert.equal(rejected.e.failure, undefined);
});

it("hosting/T365: no emitted text holds a credential or an address: what the caller says (asked, place), the limit's bucket and reset time, and GitHub's message are taken out or dropped, and each is cut", () => {
  const token = "ghs_GRANTTOKENVALUE0123456789";
  const jwt = "eyJhbGciOiJSUzI1NiJ9.eyJpc3MiOiIxMjM0NSJ9.c2lnbmF0dXJl";
  const dirty = `read ${token} with Bearer abc.def, ${jwt} at https://api.github.com/repos/o/r?access_token=${token} and git://x/y`;
  const f = classify({ status: 500, headers: { "x-ratelimit-resource": token }, body: { message: dirty } }, { asked: dirty, place: `GET /repos/o/r?token=${token} ${jwt} https://example.invalid/x`, secrets: [token] });
  const text = JSON.stringify(f);
  for (const leak of [token, jwt, "Bearer", "https://", "git://", "access_token", "example.invalid", "ghs_"]) assert.equal(text.includes(leak), false, `no ${leak} anywhere in a failure`);
  assert.match(f.asked, /^read \[removed\] with \[removed\]/);
  assert.doesNotMatch(f.asked, /github/, "an address is taken out of the caller's words too");
  // A secret the shapes do not know is taken out when the caller names it, in every field.
  const odd = "plain-secret-value-123";
  const g = classify({ status: 500, body: { message: `x ${odd} y` } }, { asked: `a ${odd}`, place: `p ${odd}`, secrets: [odd] });
  assert.equal(JSON.stringify(g).includes(odd), false);
  assert.deepEqual(g.asked, "a [removed]");
  // The limit holds only a plain name and an ISO time; anything else is dropped, not cleaned.
  const limit = (headers) => classify({ status: 429, headers }).limit;
  assert.deepEqual(limit({ "x-ratelimit-resource": "core" }), { bucket: "core" });
  assert.deepEqual(limit({ "x-ratelimit-resource": "graphql" }), { bucket: "graphql" });
  for (const bad of [token, "has space", "a/b", "x".repeat(40), "", "-lead", "https://x.invalid", "core\\nsecond"]) assert.deepEqual(limit({ "x-ratelimit-resource": bad }), { bucket: "unknown" }, `bucket ${bad.slice(0, 12)}`);
  const budget = (extra) => hosting.classifyPlatformFailure({ text: DEPENDENCY_REVIEW, bucket: "installation", budget: { remaining: 0, bucket: "installation", ...extra } }, { asked: "run a check", place: "job" });
  assert.equal(budget({ resetAt: "2026-11-28T09:00:00.000Z" }).limit.resetAt, "2026-11-28T09:00:00.000Z");
  assert.equal(budget({ resetAt: "2026-11-28T09:00:00Z" }).limit.resetAt, "2026-11-28T09:00:00Z");
  for (const bad of [token, "soon", "2026-13-45T99:99:99Z", "2026-11-28", "2026-11-28T09:00:00+01:00", 5, null, "x".repeat(300)]) assert.equal(Object.hasOwn(budget({ resetAt: bad }).limit, "resetAt"), false, `reset ${String(bad).slice(0, 12)}`);
  const odd2 = hosting.classifyPlatformFailure({ text: DEPENDENCY_REVIEW, bucket: token, budget: { remaining: 0, bucket: token } }, { asked: "run a check", place: "job" });
  assert.deepEqual([odd2.kind, odd2.ambiguous], ["other", true], "a bucket that is not a plain name is no bucket: nothing matches");
  assert.equal(JSON.stringify(odd2).includes(token), false);
  // Each text is one line and cut.
  const long = classify({ status: 500 }, { asked: "a".repeat(1000), place: `${"p".repeat(1000)}\nsecond line` });
  assert.equal(long.asked.length, 201); assert.equal(long.place.length, 201); assert.equal(long.place.includes("second"), false);
  // A status is a status: nothing else is carried in its field.
  for (const bad of [99, 600, 1.5, NaN, "500", -1]) assert.equal(Object.hasOwn(classify({ status: bad, text: "API rate limit exceeded" }) ?? {}, "status"), false, `status ${String(bad)}`);
});

it("hosting/T366: a token the caller used is taken out of the minting calls' failures whatever its shape, on the answer of GitHub as on a lost connection", async () => {
  const { keys, appWorld } = await import("../../04-test/package-check/app-fixtures.mjs");
  const { privateKey: key, verify: ok } = keys();
  const inner = appWorld({ verify: ok });
  // GitHub echoes the very bearer it was sent, followed by letters a credential shape would swallow with it.
  const echo = (match) => async (url, init = {}) => {
    const path = new URL(url).pathname;
    if (!match(path, init)) return inner.fetch(url, init);
    const bearer = String(init.headers.authorization).slice("Bearer ".length);
    return new Response(JSON.stringify({ message: `Bad credentials ${bearer}TAIL` }), { status: 500 });
  };
  const mint = (fetch) => hosting.mintToken({ app: "dispatcher", appId: "12345", privateKey: key, repo: "o/r", abilities: ["read-contents"] }, { fetch, api: inner.api, now: () => 1_800_000_000_000 }).then(() => assert.fail("a refused mint is not a grant"), (e) => e);
  const lookup = await mint(echo((path) => path === "/repos/o/r/installation"));
  assert.equal(lookup.code, "APP_TOKEN_FAILED");
  assert.equal(lookup.failure.platformMessage, "Bad credentials [removed]TAIL", "the bearer is known, so only it is taken out");
  const request = await mint(echo((path, init) => (init.method ?? "GET") === "POST" && path === "/app/installations/99/access_tokens"));
  assert.equal(request.code, "APP_TOKEN_FAILED");
  assert.equal(request.failure.platformMessage, "Bad credentials [removed]TAIL");
  // A lost connection carries the kind and no words of the error, so the bearer in them goes nowhere.
  const lost = await mint(async (url, init = {}) => { throw new Error(`socket closed for ${String(init.headers.authorization)}TAIL`); });
  assert.equal(lost.failure.kind, "network");
  assert.equal(/eyJ|Bearer|TAIL/.test(JSON.stringify(lost.failure) + lost.message), false);
});
