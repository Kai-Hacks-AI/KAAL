// core/C218 planned outer tests: id claims for ids unique per capability. Immutable to DO and CHECK.
// Each title names the contracts it checks (plan/id-claims-capability/*.md). They call judgeIdClaims,
// nextClaim, claimIndex and idClaimLane with data only. The capabilities, kinds and numbers are fixtures.
import assert from "node:assert/strict";
import { describe, it } from "node:test";

/** `kaal-core/id-claims` with the per-capability functions, or the reason the tests are blocked before any behavioural assertion. */
async function claims() {
  let mod;
  try {
    mod = await import("kaal-core/id-claims");
  } catch (e) {
    assert.fail(`blocked before behavioural assertion: kaal-core exports no ./id-claims (${e.code ?? e.message})`);
  }
  for (const name of ["judgeIdClaims", "nextClaim", "claimIndex", "idClaimLane"]) {
    assert.equal(typeof mod[name], "function", `blocked before behavioural assertion: kaal-core/id-claims exports no ${name}`);
  }
  return mod;
}

// change is shared across capabilities (a number); intent is unique per capability (a map of capability to its first claimable number).
const FROM = { change: 218, intent: { core: 52, hosting: 27 } };
const own = (capability, kind, id, name = `${capability}-${kind}-${id}.json`) => ({ name, content: { capability, kind, id } });
const shared = (capability, kind, id) => ({ name: `${kind}-${id}.json`, content: { capability, kind, id } });
const use = (capability, kind, id, path = `p/${capability}/${kind}${id}`, added = false) => ({ capability, kind, id, path, added });
const rules = (r) => r.findings.map((f) => f.rule).sort();

describe("Id claims per capability (core/C218)", () => {
  it("core/T1879 [core/F141, core/F142, core/A72]: a per-capability claim in a file named <capability>-<kind>-<id>.json passes, and a name that lacks the capability, a name that disagrees with the content, or a claim by a capability that has not adopted is a mismatch", async () => {
    const { judgeIdClaims } = await claims();
    const ok = judgeIdClaims({ claims: [own("core", "intent", 52), own("hosting", "intent", 27), shared("core", "change", 218)], used: [], from: FROM });
    assert.equal(ok.verdict, "pass");
    assert.deepEqual(ok.findings, []);
    const bad = [
      { name: "intent-52.json", content: { capability: "core", kind: "intent", id: 52 } },
      { name: "core-intent-53.json", content: { capability: "core", kind: "intent", id: 52 } },
      { name: "hosting-intent-52.json", content: { capability: "core", kind: "intent", id: 52 } },
      own("other", "intent", 5),
    ];
    for (const c of bad) {
      const r = judgeIdClaims({ claims: [c], used: [], from: FROM });
      assert.equal(r.verdict, "fail", `${JSON.stringify(c)} passed`);
      assert.ok(rules(r).includes("mismatch"), `${JSON.stringify(c)} is a mismatch`);
    }
  });

  it("core/T1880 [core/F141, core/F143, core/A72]: two capabilities may claim the same number of a per-capability kind, and one capability claiming it twice is a duplicate", async () => {
    const { judgeIdClaims } = await claims();
    const both = judgeIdClaims({ claims: [own("core", "intent", 60), own("hosting", "intent", 60)], used: [], from: FROM });
    assert.equal(both.verdict, "pass", "the same number in two capabilities is no duplicate");
    const twice = judgeIdClaims({ claims: [own("core", "intent", 60), own("core", "intent", 60, "core-intent-60-b.json")], used: [], from: FROM });
    assert.equal(twice.verdict, "fail");
    assert.ok(rules(twice).includes("duplicate"));
  });

  it("core/T1881 [core/F142, core/F143, core/N35, core/A72]: a use of a per-capability kind passes when its capability claimed it, is unclaimed with no claim and when only another capability claimed it, a record added below the capability's first claimable number is below-start, an existing one passes, and a capability that has not adopted is not judged", async () => {
    const { judgeIdClaims } = await claims();
    const have = [own("core", "intent", 55), own("hosting", "intent", 56)];
    assert.equal(judgeIdClaims({ claims: have, used: [use("core", "intent", 55, "p/a", true)], from: FROM }).verdict, "pass");
    const none = judgeIdClaims({ claims: have, used: [use("core", "intent", 57, "p/a", true)], from: FROM });
    assert.deepEqual(rules(none), ["unclaimed"]);
    const other = judgeIdClaims({ claims: have, used: [use("core", "intent", 56, "p/a", true)], from: FROM });
    assert.deepEqual(rules(other), ["unclaimed"], "another capability's claim of the number does not cover it, and is no foreign");
    const below = judgeIdClaims({ claims: [], used: [use("core", "intent", 40, "p/new", true)], from: FROM });
    assert.deepEqual(rules(below), ["below-start"]);
    assert.equal(judgeIdClaims({ claims: [], used: [use("core", "intent", 40, "p/old", false)], from: FROM }).verdict, "pass", "an existing record is grandfathered");
    assert.equal(judgeIdClaims({ claims: [], used: [use("other", "intent", 3, "p/x", true)], from: FROM }).verdict, "pass", "a capability that has not adopted is not judged");
    assert.equal(judgeIdClaims({ claims: [shared("core", "change", 218)], used: [use("core", "change", 218, "p/c", true)], from: FROM }).verdict, "pass", "a shared kind keeps its verdict");
    assert.deepEqual(rules(judgeIdClaims({ claims: [], used: [use("core", "change", 300, "p/c", true)], from: FROM })), ["unclaimed"], "a shared kind keeps its verdict");
  });

  it("core/T1882 [core/F144, core/N35, core/A73]: nextClaim with a capability gives one above that capability's highest claim of a per-capability kind or its first claimable number, is null with a reason without a capability or for one that has not adopted, and is unchanged for a shared kind", async () => {
    const { nextClaim } = await claims();
    const have = [own("core", "intent", 52), own("core", "intent", 54), own("hosting", "intent", 30), shared("core", "change", 219)];
    assert.deepEqual(nextClaim(have, FROM, "intent", "core"), { id: 55 }, "the gap at 53 is not filled");
    assert.deepEqual(nextClaim(have, FROM, "intent", "hosting"), { id: 31 });
    assert.deepEqual(nextClaim([], FROM, "intent", "core"), { id: 52 }, "none claimed gives the first claimable number");
    for (const [cap] of [[undefined], ["other"]]) {
      const r = nextClaim(have, FROM, "intent", cap);
      assert.equal(r.id, null);
      assert.ok(typeof r.reason === "string" && r.reason.length > 0);
    }
    assert.deepEqual(nextClaim(have, FROM, "change"), { id: 220 }, "a shared kind is unchanged");
    assert.deepEqual(nextClaim(have, FROM, "change", "core"), { id: 220 }, "a capability does not change a shared kind");
  });

  it("core/T1883 [core/F145, core/N35, core/A73]: claimIndex gives a capability's claimed ids by kind in ascending order, ignores other capabilities, does not depend on order and is null with a reason for a claim it cannot read", async () => {
    const { claimIndex } = await claims();
    const have = [own("core", "intent", 54), own("core", "intent", 52), own("hosting", "intent", 30), shared("core", "change", 219), own("core", "requirement", 141)];
    const expected = { index: { change: [219], intent: [52, 54], requirement: [141] } };
    assert.deepEqual(claimIndex(have, "core"), expected);
    assert.deepEqual(claimIndex([...have].reverse(), "core"), expected, "order does not matter");
    assert.deepEqual(claimIndex(have, "hosting"), { index: { intent: [30] } });
    assert.deepEqual(claimIndex(have, "nobody"), { index: {} }, "a capability with no claim has an empty index");
    for (const bad of [[{ name: "x.json", content: 7 }], 7, undefined]) {
      const r = claimIndex(bad, "core");
      assert.equal(r.index, null);
      assert.ok(typeof r.reason === "string" && r.reason.length > 0);
    }
  });

  it("core/T1884 [core/F146, core/A74]: idClaimLane(folder, \"capability\") gives an add-only row for the folder whose name pattern admits exactly <capability>-<kind>-<id>.json with the whole name as the key, and no file name matches both it and the shared row", async () => {
    const { idClaimLane } = await claims();
    const row = idClaimLane("claims/", "capability");
    const base = idClaimLane("claims/");
    assert.ok(row && base);
    assert.equal(row.kind, "id-claim-capability");
    assert.notEqual(row.kind, base.kind);
    assert.deepEqual([...row.status], ["A"]);
    assert.deepEqual([...row.roots], ["claims/"]);
    assert.ok(new RegExp(row.allow).test("claims/"));
    const mine = new RegExp(row.name);
    const theirs = new RegExp(base.name);
    for (const ok of ["core-intent-52.json", "hosting-requirement-118.json"]) assert.equal(mine.exec(ok)?.[1], ok.replace(".json", ""), ok);
    for (const bad of ["intent-52.json", "change-251.json", "core-intent-0.json", "core-intent-052.json", "Core-intent-52.json", "core-intent-52.md", "core-intent-52-b.json", "x/core-intent-52.json"]) assert.equal(mine.test(bad), false, bad);
    for (const name of ["core-intent-52.json", "hosting-requirement-118.json", "change-251.json", "case-1800.json", "intent-52.json"]) assert.equal(mine.test(name) && theirs.test(name), false, `${name} matches both rows`);
    assert.equal(idClaimLane("claims/", "elsewhere"), null, "an unknown scope gives null");
    assert.equal(idClaimLane("claims", "capability"), null, "a folder not ending in / gives null");
  });
});
