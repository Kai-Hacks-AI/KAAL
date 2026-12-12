# ACT - kaal-changes: an eval definition under the BASS standard

This retrospective covers [CHANGES CHG14](../../../../../../../packages/kaal-changes/02-changes/CHG14/plan.md): the PLAN [#4896](https://github.com/Kai-Hacks-AI/KAAL/pull/4896), its amendments [#4918](https://github.com/Kai-Hacks-AI/KAAL/pull/4918) and [#4939](https://github.com/Kai-Hacks-AI/KAAL/pull/4939), and the DO [#4934](https://github.com/Kai-Hacks-AI/KAAL/pull/4934).

## Liked

The three tasks measure what CHANGES promises, not what is easy to score: split a move into Gaps that can be closed one at a time, repair Cases that point at a Change or at another package so that delivery becomes known, and say which Changes are delivered without reading absence as delivery. The pilot shows the scorer works both ways: the reference answers earn every assertion and the wrong ones (nothing left, Cases deleted, everything delivered, absence read as delivered) do not. The scorer installs the pinned tarball and never trusts the agent's tools. Pick and Pack of `kaal-changes` at main give the same content and tarball integrity twice, so the pins can be checked.

## Learned

- A structural scorer cannot tell a good authoring task from a poor one: a deliberately poor task 1 (Gaps that restate each other, a plan that is a title, Cases that fail for a missing file) earns the same 4 of 4 as the reference. Only the quality criteria, declared before any run, tell them apart (15 of 15 against 3 of 15, `pilot/1/quality.md`).
- A Case changed during a DO needs a PLAN amendment first, even for a one-line pattern in TC40 and even when the CPO review asks for it. It took three amendments (the marker pattern, reading the frontmatter only, and the intent, repeats, quality and pin rules); each one was cheaper than the question of whether the DO may change a Case.
- The evaluator never re-pins. On a digest mismatch it stops and reports to CHANGES, which reconciles the pin separately.
- Running Pick and Pack needs real dependencies and regular directories under `node_modules`; a symlinked `node_modules` is refused.

## Lacked

- The CHG21 rules of GUIDES (`TASK_INTENT_MISSING` and the rest) are a PLAN on the GUIDES collector with no DO, so the definition has not been verified against them. `kaal-guides verify eval --definition` on main gives PASS. The CPO made that verification mandatory before any evaluation.
- No run, evaluator or model is chosen, and none is authorized.
- The pinned digests describe the shipped Skill of 0.0.1-rc.0 as of this DO. Any later change to the shipped content makes them stale and the evaluator stops; CHANGES then reconciles the pin.

## Longed For

CHG21 on main, then a re-run of `kaal-guides verify eval <RH2> --definition` with its rules. Then the Owner chooses the evaluator and authorizes a run in an eval PR; the evaluator commits only `runs/<id>/`.

## Closed

The Change is closed on its collector `kaal/engineering/kaal-changes-eval`. Nothing is claimed about `main` before the promotion. No run, npmjs publication, ruleset or WIRE was done.
