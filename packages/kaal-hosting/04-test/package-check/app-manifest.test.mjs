// os-need: platforms=linux,macos,windows; classification=in-memory; confidence=estimated
import assert from "node:assert/strict";
import { it } from "node:test";
import * as hosting from "@kaihacksai/kaal-hosting";
import { DISPATCHER } from "./app-fixtures.mjs";

// hosting/T318 (hosting/C114): the App manifest, exact bytes.

it("hosting/T318: renderAppManifest gives exact, deterministic bytes with abilities mapped to permissions and metadata always read", () => {
  const expected = [
    "{",
    '  "name": "KAAL Dispatcher",',
    '  "url": "https://github.com",',
    '  "public": false,',
    '  "hook_attributes": {',
    '    "url": "https://example.invalid",',
    '    "active": false',
    "  },",
    '  "default_events": [],',
    '  "default_permissions": {',
    '    "contents": "read",',
    '    "metadata": "read",',
    '    "pull_requests": "write"',
    "  }",
    "}",
    "",
  ].join("\n");
  assert.equal(hosting.renderAppManifest(DISPATCHER), expected);
  assert.equal(hosting.renderAppManifest(structuredClone(DISPATCHER)), expected);
  const reader = hosting.renderAppManifest({ ...DISPATCHER, abilities: ["read-contents", "read-pull-requests", "read-checks"] });
  assert.deepEqual(JSON.parse(reader).default_permissions, { checks: "read", contents: "read", metadata: "read", pull_requests: "read" });
  const writer = hosting.renderAppManifest({ ...DISPATCHER, abilities: ["read-contents", "post-checks", "raise-pull-requests"] });
  assert.deepEqual(JSON.parse(writer).default_permissions, { checks: "write", contents: "read", metadata: "read", pull_requests: "write" });
});

// hosting/T319 (hosting/C114): invalid App declarations are refused.

it("hosting/T319: renderAppManifest refuses every invalid declaration with INVALID_APP_DECLARATION, naming the field", () => {
  const bad = {
    "an ability outside the vocabulary": [{ ...DISPATCHER, abilities: ["read-contents", "read-everything"] }, /read-everything/],
    "write-pull-requests, which is not an ability (raising and approving are separate)": [{ ...DISPATCHER, abilities: ["write-pull-requests"] }, /write-pull-requests/],
    "an App that may raise and approve": [{ ...DISPATCHER, abilities: ["raise-pull-requests", "approve-pull-requests"] }, /raise-pull-requests.*approve-pull-requests|approve-pull-requests.*raise-pull-requests/],
    "an ability that writes workflows": [{ ...DISPATCHER, abilities: ["write-workflows"] }, /write-workflows/],
    "an administration ability": [{ ...DISPATCHER, abilities: ["administration"] }, /administration/],
    "a secrets ability": [{ ...DISPATCHER, abilities: ["write-secrets"] }, /write-secrets/],
    "a GitHub permission field": [{ ...DISPATCHER, default_permissions: { contents: "write" } }, /default_permissions/],
    "a hook field": [{ ...DISPATCHER, hook_attributes: { url: "https://x.example" } }, /hook_attributes/],
    "no name": [{ ...DISPATCHER, name: undefined }, /name/],
    "an empty name": [{ ...DISPATCHER, name: "  " }, /name/],
    "no owner": [{ ...DISPATCHER, owner: undefined }, /owner/],
    "an App that cannot read contents (its declaration could not be read at the base revision)": [{ ...DISPATCHER, abilities: ["raise-pull-requests"] }, /read-contents/],
    "no abilities": [{ ...DISPATCHER, abilities: [] }, /abilities/],
    "a repeated ability": [{ ...DISPATCHER, abilities: ["read-contents", "read-contents"] }, /read-contents/],
    "a field outside the format": [{ ...DISPATCHER, colour: "red" }, /colour/],
    "an app name that is not lower-case words": [{ ...DISPATCHER, app: "Dispatcher App!" }, /app/],
  };
  for (const [why, [declaration, field]] of Object.entries(bad)) {
    assert.throws(() => hosting.renderAppManifest(declaration), (e) => e.code === "INVALID_APP_DECLARATION" && field.test(e.message), why);
  }
});

// hosting/T1968 (hosting/C244): the one ability that writes contents, held by the approver alone.
const APPROVER = { ...DISPATCHER, app: "approver", name: "KAAL Approver", abilities: ["read-contents", "write-contents", "read-pull-requests", "read-checks", "approve-pull-requests"] };

it("hosting/T1968 [hosting/F129]: write-contents maps to contents write, and only the approver role may hold it", () => {
  assert.deepEqual(JSON.parse(hosting.renderAppManifest(APPROVER)).default_permissions, { checks: "read", contents: "write", metadata: "read", pull_requests: "write" });
  assert.deepEqual(hosting.checkAppRole(APPROVER), { ok: true, findings: [] });
  for (const app of ["inspector", "dispatcher"]) {
    const found = hosting.checkAppRole({ ...APPROVER, app, abilities: ["read-contents", "write-contents"] });
    assert.equal(found.ok, false);
    assert.deepEqual(found.findings, [`the ${app} may not hold write-contents`]);
  }
});
