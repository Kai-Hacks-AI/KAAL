# ACT - Engineering CHG47: lanes name the verifier version, binding is a separate policy

This retrospective covers [CHG47](../../../../../../../engineering/.kaal/02-changes/CHG47/plan.md): PLAN [#4925](https://github.com/Kai-Hacks-AI/KAAL/pull/4925), SYNC [#4945](https://github.com/Kai-Hacks-AI/KAAL/pull/4945), DO [#4950](https://github.com/Kai-Hacks-AI/KAAL/pull/4950), PLAN amendment 1 [#4958](https://github.com/Kai-Hacks-AI/KAAL/pull/4958) and its DO [#4996](https://github.com/Kai-Hacks-AI/KAAL/pull/4996). Item 11 of `engineering/13-source/github/workflows/standard.md` now states three dimensions that stay independent. A **lane** (`verify <cap> (proto)`, `(next)`, `(latest)`) names the verifier, the capability version performing the verification: `proto` is the current unpublished development, `latest` and `next` come from the npmjs dist-tags, the model starts with `proto` and `latest` and `next` follows the stable baseline (deployed in `engineering/.kaal`). The **scope** (Current = main, Target = the incoming branch, and the Change with its own Test Cases) is not decided by the lane, so any lane can verify any scope. **Binding** is its own policy (`KAAL_<CAP>_BINDING`, default `proto` until `latest` is operational) and alone feeds the one required summary `verify <cap>`; a binding lane that is off, absent or silent is UNKNOWN, never PASS. A lane that is off, not yet instantiated or absent is shown and never omitted. Engineering's own rows are its `proto`, with no `next` or `latest`. TC638 is GREEN, 7/7 (3/7 before the second DO). No workflow, WIRE, ruleset or variable was touched; no lane exists in any workflow yet.

## Liked

- The CPO and Owner challenges changed the model twice before any workflow carried it: the first DO had written binding into the lane definition (only `latest` could decide), and the second correction then showed that a lane identifies the verifier and not the scope. Both were fixed by a narrow PLAN amendment with RED Cases, not by editing the standard in place.
- The standard is data: TC638 reads it as data and runs no workflow.

## Learned

- Lane identity, verification scope and binding policy are three independent dimensions. Mixing any two (a lane that fixes the Cases it runs, a lane that is always binding) hard-wires a policy into the vocabulary and makes the next policy a rewrite.
- A rule about the future needs its enforcement shown during adoption, not by the Case: TC638 proves the standard says it, nothing proves a workflow behaves that way yet.
- The Owner's invariant (12-11): Current is main, Target is the branch, a Change is its folder. Change Cases verify the declared delta and retire at closure; permanent Cases verify conformance independently. A comparison for a move or a rename has to cover the full affected permanent scope (see CHG50).

## Lacked

- Enforcement is not demonstrated: no workflow has lanes, no variable exists, no required summary reports UNKNOWN for a missing binding lane. The first adoption Change has to show it, with its own WIRE and the Owner's go.
- Test Case selection and how an expected RED is handled (a Change declaring a current Case it expects RED, with the reasoning and a Case for the replacement) are not decided. They are the scope dimension and need their own proposal.
- The exact layout of the `next` deployment under `engineering/.kaal` (and the cleanup that location may need) is left to the adoption Change for the first `next` lane.
- The planned-rows Case in `kaal-hosts.case.test.ts` was red on this collector from CHG46's move; it is not CHG47's and is fixed by CHG50.

## Longed For

Promotion, then the adoption Changes, one per workflow and each ending in its own WIRE: first the `proto` rows for hosts and releases, then the new capability workflows. Githooks and similar machinery follow as their own Changes. Flipping a variable is the Owner's own activation. The scope proposal (Current, Target, Change; expected RED) comes before any lane runs a Case.

## Closed

The Change is closed on its collector `kaal/engineering/workflow-lanes`. Nothing is claimed about `main` before the promotion.
