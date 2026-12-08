---
id: REQ9
guid: 056129f5-2823-4255-9f81-c86e401e4774
---

# REQ9 - GUIDES tests itself the way every KAAL package does

`kaal-guides verify self` is the self-check of GUIDES, invoked the same way as `kaal-shares verify self` (SHARES REQ16 states the interface, SHARES owns the contract and GUIDES owns what operational means for it). It takes no argument and no input, works on the deployed Skill folder alone (no source tree, no build tooling, no root `package.json`, no other package) and prints exactly one `kaal-shares/result@1` with tool `kaal-guides verify self`. It runs the self-check Cases the Skill ships (`scripts/self-check/`) with Node's own test runner, and `detail` is an Observer-shaped report. Exit codes are SHARES': 0 PASS, 1 FAIL, 2 UNKNOWN, 3 ERROR.

Operational means: the command starts, the rules suite and its reporter load, a known-good Skill verifies PASS and a known-bad one fails with its rule's code. A broken rules suite is FAIL. The upstream validator is an external prerequisite: missing, the Cases that need it are UNKNOWN, and with `KAAL_REQUIRE_VALIDATOR=1` it is FAIL. Wrong use is ERROR. The self-check says GUIDES is operational; it does not say that a Skill is valid, which is `verify skill`, and it does not judge the Skills in a place.

[TC33](test-cases/TC33-verify-self.test.ts) verifies it through the public command on a copy of the Skill folder alone.
