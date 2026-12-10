# ACT - SHARES CHG8, the target-agnostic standard test of the command contract

This retrospective covers [SHARES CHG8](../../../../../../../packages/kaal-shares/02-changes/CHG8/plan.md): the PLAN [#4623](https://github.com/Kai-Hacks-AI/KAAL/pull/4623), the amendment [#4644](https://github.com/Kai-Hacks-AI/KAAL/pull/4644) and the DO [#4649](https://github.com/Kai-Hacks-AI/KAAL/pull/4649). The Owner's point: a capability does not know the details of others, so its controls and tests must be target agnostic, and Engineering, the consumer, wires them. For SHARES that is `judgeCommand` and `kaal-shares verify command` (REQ20): SHARES judges the captured help, result and misuse runs it is handed and never runs or names a target. Nothing here claims anything about `main`, and nothing is published or shipped.

## Liked

- The shape held up. The consumer orchestrates (runs the target, captures `{ exit, stdout }`), SHARES judges, and adding a target changes only the consumer's configuration. The three checks read no wording.
- The CPO's PLAN review made the misuse run mandatory before any code existed, with a missing run UNKNOWN, never PASS. The DO and both Cases follow that.
- The target Case (TC321) and the change Case (TC440) were RED at the PLAN and GREEN at the DO, on the Pick build, with the SHARES regression run otherwise unchanged.

## Learned

- A new requirement in the solution tree reaches Cases that count targets. TC439 (CHG7, one RH3 row per target) went RED because REQ20 exists, although RH3 is the frozen rc.0 definition. It needed a narrow amendment (#4644) before the DO could land: the closed Change's Case is retired, the frozen evidence is untouched. Looking for Cases that enumerate all targets would have caught it at the PLAN.
- Any change to the shipped Skill changes its digest, so TC310 forces an RH1 re-record each time. That was done again (four fresh Sonnet agents, the recorder re-ran every command, all four outcomes observed), and its cost is real.
- The digest that counts is the one of the Pick build, not of a plain compile; the local check was done on Pick's output, the same route as the workflow.

## Lacked

- No consumer exists yet. Engineering's per-package configuration that would run the targets and fold today's compatibility row into it is its own Change; nothing here proves the standard against a real target beyond the Cases.
- The fifth self-check Case covers a round trip only. The agent eval (RH1) does not exercise the new verb, so no agent has yet been observed using `verify command` from the Skill.

## Handed over

- Engineering: the run-record shape and the three checks are in `references/command-standard.md` of the Skill. Wiring the targets, the CI row and `.kaal/config/` stay with Engineering.
- Promoting takes the CHG8 collector to main as one promotion, after a freshness SYNC. This adds to the library, the command and the Skill, so it changes the artifact digest: it belongs to a later release (rc.1 scope) and needs the Owner's go. The published rc.0 is unchanged.

## Closed

The Change is closed on the collector when this ACT merges. Shipping, the tag and publication are separate and not authorized here.
