// hosting/C258 draft Cases T2018 to T2021. RED on main: `create-tags` is not an ability and `createTag` does not exist.
// Delivered by the DO into 04-test/package-check/app-tags.test.mjs (T2018 to T2020) and 04-test/engineering-check/plan/app-tags.test.mjs (T2021).
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { it } from "node:test";
import { fileURLToPath } from "node:url";
import * as hosting from "@kaihacksai/kaal-hosting";
import { DISPATCHER, granted, mint } from "./app-fixtures.mjs";

const SHA = "3".repeat(40);
const PUBLISHER = { ...DISPATCHER, app: "publisher", name: "KAAL Publisher", owner: "kaal-review", appId: "5990001", abilities: ["read-contents", "create-tags"] };
const WORLD = {
  declarations: [{ path: "packages/kaal-review/13-source/github-apps/publisher.json", declaration: PUBLISHER }],
  appId: "5990001", slug: "kaal-publisher", installPermissions: { metadata: "read", contents: "write" },
};
const ID = { app: "publisher", appId: "5990001" };
const NAME = "@kaihacksai/kaal-hosting@1.2.3";
const ALLOWED = ["@kaihacksai/*@*"];
const route = (r) => (r.method === "POST" && r.path === "/repos/o/r/git/refs"
  ? { status: 201, json: { ref: r.body.ref, object: { sha: r.body.sha, type: "commit" } } }
  : { status: 404, json: { message: "Not Found" } });

it("hosting/T2018 [hosting/F130]: create-tags maps to contents write and only the publisher role may hold it, with read-contents and nothing else", async () => {
  assert.deepEqual(JSON.parse(hosting.renderAppManifest(PUBLISHER)).default_permissions, { contents: "write", metadata: "read" });
  assert.deepEqual(hosting.checkAppRole(PUBLISHER), { ok: true, findings: [] });
  for (const app of ["approver", "inspector", "dispatcher"]) {
    assert.deepEqual(hosting.checkAppRole({ ...PUBLISHER, app, abilities: ["read-contents", "create-tags"] }).findings, [`the ${app} may not hold create-tags`]);
  }
  for (const extra of ["write-contents", "approve-pull-requests", "raise-pull-requests", "enable-auto-merge", "post-checks", "read-pull-requests"]) {
    assert.deepEqual(hosting.checkAppRole({ ...PUBLISHER, abilities: ["read-contents", "create-tags", extra] }).findings, [`the publisher may not hold ${extra}`]);
  }
  await mint(["read-contents"], { declaration: PUBLISHER, installPermissions: { metadata: "read", contents: "write" } });
  await assert.rejects(mint(["read-contents"], { declaration: PUBLISHER, installPermissions: { metadata: "read", contents: "read" } }), (e) => e.code === "APP_INSTALLATION_MISMATCH");
});

it("hosting/T2019 [hosting/F131]: createTag sends one POST of the fixed form with the grant's token, verifies the ref and its commit, and returns a frozen fact Hosting made", async () => {
  const { grant, api } = await granted(["read-contents", "create-tags"], route, WORLD, ID);
  const mark = api.mark();
  const fact = await hosting.createTag("o/r", { name: NAME, revision: SHA }, { grant, allowed: ALLOWED, fetch: api.fetch, api: api.api });
  assert.deepEqual(fact, { repo: "o/r", name: NAME, revision: SHA });
  assert.equal(Object.isFrozen(fact), true);
  assert.deepEqual(hosting.factOrigin(fact), { app: "publisher", repo: "o/r" });
  assert.equal(hosting.factOrigin({ ...fact }), null, "a copy is not Hosting's fact");
  const sent = api.requests.slice(mark);
  assert.equal(sent.length, 1, "one request: no read before it, none after, no retry");
  assert.equal(sent[0].method, "POST");
  assert.equal(sent[0].path, "/repos/o/r/git/refs");
  assert.match(sent[0].headers.authorization, /^Bearer ghs_GRANT/);
  assert.deepEqual(sent[0].body, { ref: `refs/tags/${NAME}`, sha: SHA });
});

it("hosting/T2020 [hosting/F131]: createTag refuses before any request, and an existing tag is TAG_EXISTS after one request and is never moved", async () => {
  const { grant, api } = await granted(["read-contents", "create-tags"], route, WORLD, ID);
  const mark = api.mark();
  const opts = { grant, allowed: ALLOWED, fetch: api.fetch, api: api.api };
  const refused = (code, call) => assert.rejects(call, (e) => e.code === code);
  for (const name of ["", "-x", "/x", "a..b", "a b", "a\u0001b", "a~b", "a^b", "a:b", "a?b", "a*b", "a[b", "a\\b", "a/", "a.lock", "refs/tags/a"]) {
    await refused("INVALID_TAG", hosting.createTag("o/r", { name, revision: SHA }, opts));
  }
  for (const revision of ["", "HEAD", "3".repeat(39), "A".repeat(40)]) await refused("INVALID_TAG", hosting.createTag("o/r", { name: NAME, revision }, opts));
  await refused("INVALID_TAG", hosting.createTag("o/r", { name: NAME, revision: SHA, force: true }, opts));
  await refused("INVALID_TAG", hosting.createTag("o/r", { name: NAME, revision: SHA }, { ...opts, token: "x" }));
  const without = await granted(["read-contents"], route, { ...WORLD, declarations: [{ path: "packages/kaal-review/13-source/github-apps/publisher.json", declaration: PUBLISHER }] }, ID);
  await assert.rejects(hosting.createTag("o/r", { name: NAME, revision: SHA }, { grant: without.grant, allowed: ALLOWED, fetch: without.api.fetch, api: without.api.api }));
  for (const allowed of [undefined, [], [""], ["*"], ["**"], [1]]) await refused("INVALID_TAG", hosting.createTag("o/r", { name: NAME, revision: SHA }, { ...opts, allowed }));
  for (const name of ["@other/kaal-hosting@1.2.3", "@kaihacksai/a/b@1", "@kaihacksai/x", "v1.2.3"]) await refused("TAG_OUT_OF_SCOPE", hosting.createTag("o/r", { name, revision: SHA }, opts));
  assert.equal(api.requests.length, mark, "nothing was sent");
  const taken = await granted(["read-contents", "create-tags"], () => ({ status: 422, json: { message: "Reference already exists" } }), WORLD, ID);
  const m = taken.api.mark();
  await refused("TAG_EXISTS", hosting.createTag("o/r", { name: NAME, revision: SHA }, { grant: taken.grant, allowed: ALLOWED, fetch: taken.api.fetch, api: taken.api.api }));
  const sent = taken.api.requests.slice(m);
  assert.equal(sent.length, 1, "no retry and no second call");
  assert.deepEqual(sent.map((r) => r.method), ["POST"], "an existing tag is never moved");
});

it("hosting/T2021 [hosting/A58]: app-tags.ts sends no method but POST, and nothing under scripts/github updates or deletes a ref or a tag", () => {
  const dir = join(dirname(fileURLToPath(import.meta.url)), "../../05-src/skills/kaal-hosting/scripts/github");
  const tags = readFileSync(join(dir, "app-tags.ts"), "utf8");
  assert.deepEqual([...new Set([...tags.matchAll(/method:\s*"([A-Z]+)"/g)].map((m) => m[1]))], ["POST"]);
  for (const file of readdirSync(dir).filter((f) => f.endsWith(".ts"))) {
    const text = readFileSync(join(dir, file), "utf8");
    assert.doesNotMatch(text, /git\/refs?\/[^`"']*[`"'][^]{0,200}method:\s*"(PATCH|DELETE)"/, `${file} updates or deletes a ref`);
    assert.doesNotMatch(text, /method:\s*"DELETE"/, `${file} deletes`);
    assert.doesNotMatch(text, /@kaihacksai/, `${file} names the consumer's scope`);
  }
});
