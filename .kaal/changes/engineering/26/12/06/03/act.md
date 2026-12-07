# ACT - Engineering CHG7: the hotfixing ruleset and its isolated check

This retrospective covers [CHG7](../../../../../../../engineering/.kaal/02-changes/CHG7/plan.md): the PLAN [#4146](https://github.com/Kai-Hacks-AI/KAAL/pull/4146) with its amendments [#4176](https://github.com/Kai-Hacks-AI/KAAL/pull/4176), [#4195](https://github.com/Kai-Hacks-AI/KAAL/pull/4195) and [#4198](https://github.com/Kai-Hacks-AI/KAAL/pull/4198), and the DO [#4157](https://github.com/Kai-Hacks-AI/KAAL/pull/4157). It delivers the source of the `00 - hotfixing` ruleset, the two entry kinds, and an isolated check built from content.

## Liked

The check is judged from content only: the fix-less state is the head with every element outside the Defect restored to the base, the same verifying Case is observed RED there and GREEN on the head, and a flow-down of main is told apart by content and needs no Defect. Observation (`verify hotfix`, kaal-tests) and judgement (`compose hotfix`, Engineering) are two jobs; CONTROLS' `check hotfix` replaces the second one later.

## Learned

- The first design read the known-red list; the list is empty on the head, because the entry is removed with the fix. Cases are found by `verifies` instead.
- Three CPO findings each closed a way for the check to be fooled: a closed Defect on the branch must not be judged against a new hotfix; a Case that is observed must be a Case that is judged (one discovery boundary); the same Case, byte for byte, in both observations.
- Two workflow sources cannot share a job graph, so `compose hotfix` waits for the observing run of the same head and fetches its reports. A missing artifact or a timeout is UNKNOWN, never skipped-green.
- Sequencing deviation: the DO [#4157](https://github.com/Kai-Hacks-AI/KAAL/pull/4157) merged before the PLAN amendment 4 [#4198](https://github.com/Kai-Hacks-AI/KAAL/pull/4198). The DO already enforces the discovery boundary that the amendment states, and the amendment's Case (TC19) was applied to it before merging, but the amendment ought to have landed first. The DO merged before the amendment was approved or merged. This ACT is held until #4198 has merged, so the amendment precedes the closure. The live evidence gate and the separate WIRE decisions (install and cut, then activation) are unchanged.

## Lacked

- No live evidence: the hand-off between the two workflows, and the dry runs on the BUG2 and BUG1 hotfix pull requests, need the workflows installed (a `.github` WIRE with the Owner's own go) and the `hotfixing` branch cut.
- The scope judgement (only the declared elements differ) is not here; it is CONTROLS' `check hotfix`, and the pull request review holds it until then.

## Longed For

Install the two workflows, cut `hotfixing` from main, run the dry runs, and upload the ruleset only after that evidence, each step on the Owner's own go.

## Closed

The Change is closed on its collector. Nothing is claimed about `main` before the promotion, and the ruleset is not uploaded. No `.github` file, ruleset or required check was changed.
