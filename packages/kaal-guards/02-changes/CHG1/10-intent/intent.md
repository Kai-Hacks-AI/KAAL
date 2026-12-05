---
id: INT1
guid: ceee8a9c-c27c-4fe4-9982-55cc4d708c8b
---

# GUARDS = common execution of declared assignments

Engineering needs one way to execute what folders declare, the same way at every station: a Git hook, a CI check (including a check a ruleset requires) or cron. A folder declares its guards in a `guards.json`. `kaal-guards run` finds the declarations, executes them and reports what it did.

- GUARDS executes declared assignments and reports facts. TESTS discovers and observes Cases. CONTROLS judges evidence. Engineering owns all wiring and may wire any executable directly, without GUARDS. GUARDS is not a mandatory intermediary.
- Missing evidence is UNKNOWN, never a pass. A failure anywhere in a pipeline stays visible.
- rc.0 is the `run` command. Discoverable declared coverage (where is Case X exercised, where is Control Y judged) may follow in later rc.x.

Out of scope for this Change: any WIRE, activation, ruleset or publication, and migration of the legacy Guard. When wired, the check appears in GitHub under the check-name prefix `KAAL guards`.

**Verified by:** a clean consumer's agent runs `kaal-guards run` on a fixture workspace and reports which declared guards ran, which failed and what could not be run, without calling UNKNOWN or an incomplete run a pass.
