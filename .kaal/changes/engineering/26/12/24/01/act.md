# ACT - Engineering CHG79: state the promotion rule as the Owner decided it

This retrospective covers [CHG79](../../../../../../../engineering/.kaal/02-changes/CHG79/plan.md). On 23 December the Owner lifted the blanket restriction of one promotion at a time: independent promotions may run in parallel, dependent or conflicting ones are sequenced, and every verification, validation and approval gate is unchanged. Two live texts still stated the old rule. All of it is CPO approved and merged on the collector `kaal/engineering/promotion-wording`, cut from main at `27c122e6`:
- PLAN [#5339](https://github.com/Kai-Hacks-AI/KAAL/pull/5339) (`8ec12349`);
- PLAN amendment 1 [#5341](https://github.com/Kai-Hacks-AI/KAAL/pull/5341) (`acb0bbbe`), which named T650;
- DO [#5343](https://github.com/Kai-Hacks-AI/KAAL/pull/5343) (`0d5c8c8f`).

## What changed

Wording only; nothing under `.github/` changed, so nothing is wired, installed or activated.

- **`engineering/controls/README.md`**, control `one-promotion`: it keeps its id and its I1/F1/A1 shape, and states that each promotion is validated against the `main` it lands on, that independent promotions may run in parallel, and that a dependent or conflicting one is sequenced and validated afresh once the one it depends on has landed. Its assurance stays honest: a directive kept by people and Agents, with the operation claim unresolved until a case reads it from observed records.
- **`engineering/release-management/05-src/wiring/templates/sync.md`** and the identical sentence in its draft in `C45-sync-template/interface.md`.
- **T653 restated**: it requires `in parallel` and `sequenced` instead of `one promotion at a time`. T650 is unchanged.

## Test results

Linux, Node 24.

- **The Change Cases are GREEN, 6 of 6.** TC791 (the control, 3 tests) and TC792 (the template, 3 tests). Each was RED against the old wording (2 failures each); T653 was RED against the old template ("does not say in parallel").
- **Regression:** the 21 Cases of release-management C27, C45, C46, C53, C54 and C63 give identical results before and after the DO edit. One fails in both, T284 (the dispatcher source is absent from the Engineering wiring sources), which is red on the collector and not ours. T650 stays green after the draft moved with the template.

## Liked

- **The Owner's rule, stated once and dated.** The control says what was decided and by whom, without relaxing a gate.
- **The amendment found a standing Case before the DO pushed.** Comparing the Cases that read the template before and after the edit showed T650 holds the template equal to its draft; the DO waited for the amendment.

## Learned

- **A text with a Case beside it has two copies.** The template and its draft in an old Change must stay equal; look for the Case that pins the copy before editing the text.

## Lacked

- **Legacy statements remain.** The legacy `branching` text, old Change files, the A106 mapping and the controls I63 and CTL32 still contain the old words. They are prior art or records and were left alone on purpose.
- **F1 is still a directive.** No case reads observed pull requests to show dependent promotions were sequenced.

## Longed For

- **The promotion of CHG79,** reviewed separately, with a SYNC first (the collector is one commit behind main).

## Closed

The Change step is closed on its collector `kaal/engineering/promotion-wording`. Nothing is claimed about `main` before the promotion. It makes no WIRE, activation, variable, ruleset, authorization, tag, staging or publication.
