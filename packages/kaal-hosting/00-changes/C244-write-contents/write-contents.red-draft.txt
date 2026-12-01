// hosting/C244 draft Cases T1968 and T1969. RED on main: `write-contents` is not an ability.
// Delivered by the DO into 04-test/package-check/app-manifest.test.mjs and app-token.test.mjs (imports as there).
import assert from "node:assert/strict";
import { it } from "node:test";
import * as hosting from "@kaihacksai/kaal-hosting";
import { DISPATCHER, mint, PERMISSIONS } from "./app-fixtures.mjs";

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

it("hosting/T1969 [hosting/F129]: the installation must hold contents write exactly when the declaration lists write-contents", async () => {
  const abilities = ["read-contents", "write-contents", "read-pull-requests"];
  const written = { ...PERMISSIONS, contents: "write", pull_requests: "read" };
  const ok = await mint(["read-contents"], { declaration: { ...DISPATCHER, abilities }, installPermissions: written });
  assert.deepEqual(hosting.grantAbilities(ok.grant), ["read-contents"]);
  const refuse = (world) => assert.rejects(mint(["read-contents"], world), (e) => e.code === "APP_INSTALLATION_MISMATCH");
  await refuse({ declaration: { ...DISPATCHER, abilities: ["read-contents", "read-pull-requests"] }, installPermissions: written });
  await refuse({ declaration: { ...DISPATCHER, abilities }, installPermissions: { ...written, contents: "read" } });
});
