---
id: RT2
guid: 321a86ea-8e20-4271-b885-216a71ae5f83
status: observed
kind: retro
---

# RT2 - ACT of TESTS CHG12: the way of working first, as a Skill

The ACT of [CHG12](../../02-changes/CHG12/plan.md). An observed learning, not a standard. It carries no requirement, Case or rule, and it changes no behaviour.

## What the Change did

Merged on main: the PLAN [#4684](https://github.com/Kai-Hacks-AI/KAAL/pull/4684), Amendment 1 [#4698](https://github.com/Kai-Hacks-AI/KAAL/pull/4698) (TC37 follows the latest retained eval run) and the DO [#4707](https://github.com/Kai-Hacks-AI/KAAL/pull/4707), which carries Amendment 2. REQ19 and GAP1 are GREEN (TC701, TC702, TC37).

- The Skill leads with the way of working. The command reference is unchanged underneath.
- One executable worked example, `defective.sh` and `corrected.sh`, run with only the environment faked. It needs bash and jq and no kaal-tests command.
- An AGENTS.md pointer to the Skill.
- Eval `RH0` runs 261210-01 and 261210-02 (N=1, exploratory): the Skill arm reads 8 of 8 rows as the frozen key says, so the reading rules did not regress.

## Learnings

1. **The CPO's review improved the Case, not only the wording.** TC701 first asserted any non-zero exit for the defective step. The review asked for the right verdict: a jq program that cannot run is an execution ERROR (exit 3), not a verification FAIL. A weak assertion would have passed with the wrong category.
2. **A fake must match the observed contract.** A fake that copies the implementation's assumption proves only that the code agrees with itself. The Skill now says to validate fakes against what the external system was observed to do.
3. **A Case that pins a hash of the Skill pays on every edit.** TC37 forced an amendment and two eval re-runs (261210-01, then -02) for two small Skill edits. Following the latest run removed the hard-coded id; the cost of re-running remains by design, because the Skill is what the eval judges.
4. **Teaching is not yet evaluated.** The eval shows that reading rules held. Whether the new way of working changes what an agent does with a workflow step (arms P, A and B on the worked example) is for GUIDES to create and REVIEWS to run.

## Findings (recorded, not fixed here)

- **F1 `test/consumer.test.mjs` fails on main** (`npm test` in the package). It fails on a clean checkout of main before CHG12 and after it: the first assertion shows `Cannot find module '.../packages/kaal-tests/undefined'`, a command run with an undefined script path. The cause is not investigated. It is the package's old install-path test; the harvest and the retirement inventory treat the machinery as held, so no fix is made here and no Change is planned.
- **F2 Machinery is held.** The unpromoted CHG9 to CHG11 are closed as superseded ([backlog](../../01-backlog/backlog.md) S1 to S3); their collector branches are not yet deleted.
- **F3 No retirement is authorized.** Live consumers remain ([inventory](../../14-operations/retirement-inventory.md)).

Whether any of this becomes a requirement, a control or a new Change is a separate product decision.
