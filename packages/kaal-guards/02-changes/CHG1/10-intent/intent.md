---
id: INT1
guid: ceee8a9c-c27c-4fe4-9982-55cc4d708c8b
---

# GUARDS protects a declared subject

Consumers commission protection of a subject, for example a promotion, not the running of a mechanism. `kaal-guards protect <subject>` exercises the safeguards that folders assign to that subject in a `guards.json`, the same way at every station (a Git hook, a CI check including one a ruleset requires, or cron), and reports what it did. The subject is independent of the station. The declarations stay discoverable from files: which safeguards protect an operation.

- GUARDS protects by exercising assigned safeguards and reports facts, and captures their results without interpreting them (a CONTROLS result passes through as found). TESTS verifies, CONTROLS checks evidence against criteria, REVIEWS validates by judgement. Engineering owns all wiring and may wire any executable directly, without GUARDS. GUARDS is not a mandatory intermediary.
- Missing evidence is UNKNOWN, never a pass. A failure anywhere in a pipeline stays visible.
- rc.0 is the `protect` command. Cross-station discoverability (where a Case is verified, where a Control is checked, which safeguards protect an operation) grows in later rc.x; rc.0 already lists the declared subjects.

Common command semantics (the `kaal-shares/result@1` result and its exit codes) come from SHARES, and OS specifics, Git and GitHub from HOSTS; GUARDS owns neither.

Out of scope for this Change: any WIRE, activation, ruleset or publication, and migration of the legacy Guard. When wired, the check appears in GitHub under the check-name prefix `KAAL guards`.

**Verified by:** a clean consumer's agent runs `kaal-guards protect <subject>` on a fixture workspace and reports which safeguards ran, which are FAIL and which ended in ERROR or UNKNOWN, without calling UNKNOWN or an incomplete run a pass.
