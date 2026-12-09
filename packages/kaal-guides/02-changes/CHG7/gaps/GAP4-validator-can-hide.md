---
id: GAP4
guid: 05dc2342-9da0-4b51-8b19-31cbba2c9d76
targets: [ea8f0edf-fc73-4388-96b1-048ac0ef5f03]
---

# GAP4 - a missing validator can hide behind a green test run

**Current:** a Case that needs the upstream validator reads UNKNOWN when it is missing, and `node --test` still exits 0, so a green `npm test` can hide that the essential Cases did not run.

**Target:** when `KAAL_REQUIRE_VALIDATOR=1` the Cases that need the validator fail instead of reading UNKNOWN. Engineering installs the pinned validator and sets it in the workflow; without it set, the Cases keep reading UNKNOWN, never RED.
