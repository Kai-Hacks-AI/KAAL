// guard/T1848, planned in guard/C213, amended after the CPO's hold on the derived swaps (#3234): a swap has landed only on
// evidence of the WIRE, not on identity coverage alone. `landed()` (engineering/guard/acceptance/landed.mjs, written in the DO)
// judges one workflow from the text of its legacy file and its successor and the identity lines the fixture pins. The evidence:
//  - the successor carries every identity line (it is the required context now), and
//  - the legacy workflow is either already absent (retired after its swap), or no longer carries any identity line and its job
//    is marked `(legacy`, as the swap WIRE leaves it (release/C168).
// Identity coverage alone is not authorization to retire a legacy workflow: that is its own WIRE and Owner decision. These Cases
// only classify, so Guard's Cases never read an unlanded swap as landed. Both files missing throws, never skips.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(HERE, "../../..");
const FIXTURE = JSON.parse(readFileSync(join(HERE, "fixtures", "check-identities.json"), "utf8"));
const { landed } = await import("./landed.mjs");

const ID = ["name: Promotion Source"];
const LEGACY_OLD = "jobs:\n  promotion-source:\n    name: Promotion Source\n";
const LEGACY_MARKED = "jobs:\n  promotion-source:\n    name: Promotion Source (legacy pull_request_target)\n";
const SUCCESSOR = "jobs:\n  promotion-source:\n    name: Promotion Source\n";
const SUCCESSOR_BARE = "jobs:\n  origin:\n    name: 'Promotion Source: origin'\n";

describe("guard/N7, guard/A11: a swap has landed only on the evidence of its WIRE", () => {
  it("guard/T1848 [guard/N7]: the successor carries the identity and the legacy job is marked (legacy: landed", () => {
    assert.equal(landed({ legacy: LEGACY_MARKED, successor: SUCCESSOR, identity: ID }).landed, true);
  });

  it("guard/T1848 [guard/N7]: the legacy workflow is absent and the successor carries the identity: landed, retired", () => {
    assert.equal(landed({ legacy: null, successor: SUCCESSOR, identity: ID }).landed, true);
  });

  it("guard/T1848 [guard/N7]: the successor carries the identity but the legacy workflow still carries it: not landed", () => {
    const r = landed({ legacy: LEGACY_OLD, successor: SUCCESSOR, identity: ID });
    assert.equal(r.landed, false);
    assert.equal(r.reason, "legacy-still-required");
  });

  it("guard/T1848 [guard/N7]: the successor carries the identity but the legacy job is not marked (legacy: not landed", () => {
    const r = landed({ legacy: "jobs:\n  promotion-source:\n    name: Something else\n", successor: SUCCESSOR, identity: ID });
    assert.equal(r.landed, false);
    assert.equal(r.reason, "legacy-not-marked");
  });

  it("guard/T1848 [guard/N7]: the successor lacks the identity: not landed, however the legacy workflow stands", () => {
    for (const legacy of [LEGACY_OLD, LEGACY_MARKED, null]) {
      const r = landed({ legacy, successor: SUCCESSOR_BARE, identity: ID });
      assert.equal(r.landed, false);
      assert.equal(r.reason, "identity-missing");
    }
  });

  it("guard/T1848 [guard/N7]: the legacy workflow and its successor both missing throws, never skips", () => {
    assert.throws(() => landed({ legacy: null, successor: null, identity: ID }), /neither/);
  });

  it("guard/T1848 [guard/N7]: on the installed tree at least one swap has landed, so the Cases are not vacuous", () => {
    const read = (f) => (existsSync(join(REPO, ".github", "workflows", f)) ? readFileSync(join(REPO, ".github", "workflows", f), "utf8") : null);
    const swaps = Object.keys(FIXTURE.successors ?? {}).filter((w) => landed({ legacy: read(w), successor: read(FIXTURE.successors[w]), identity: FIXTURE.workflows[w] }).landed);
    assert.ok(swaps.length > 0);
  });
});
