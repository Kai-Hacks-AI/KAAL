# ACT - Engineering CHG39: the GitHub workflow and Engineering's own workflow

This retrospective covers [CHG39](../../../../../../../engineering/.kaal/02-changes/CHG39/plan.md): PLAN [#4726](https://github.com/Kai-Hacks-AI/KAAL/pull/4726), SYNC [#4783](https://github.com/Kai-Hacks-AI/KAAL/pull/4783), amendments [#4786](https://github.com/Kai-Hacks-AI/KAAL/pull/4786), [#4838](https://github.com/Kai-Hacks-AI/KAAL/pull/4838), [#4861](https://github.com/Kai-Hacks-AI/KAAL/pull/4861) and [#4868](https://github.com/Kai-Hacks-AI/KAAL/pull/4868), and DO [#4834](https://github.com/Kai-Hacks-AI/KAAL/pull/4834). The sources now hold a `GitHub` workflow (`check code (Actions)`, `check code (JS/TS)`, `check dependencies`, calling the reusable `github-codeql.yml` and `github-dependency-review.yml`), Engineering's own workflow in the capability shape of STD1 item 9 with a fixed `proto engineering` row, two confs (`engineering.conf` and the WIRE source `engineering.github.conf`), the naming rule in `standard.md` item 10, and the permanent Target Case `github.case.test.ts` (TC630), which replaced CHG22's TC41 in the same DO. Every reporting row states its result for a person and an agent from one value, the result carrying every detail the summary shows. TC619, TC620, TC622, TC623, TC625 and TC46 are GREEN. TC621 stays RED by plan until the ruleset step. Nothing is wired: `.github` is untouched, no ruleset or required check changed.

## Liked

- The permanent Case landed in the same DO that removed TC41, so there was no commit without the protection.
- Reusable workflows give fixed row names with no matrix, so the check names a ruleset needs can be read from the source.

## Learned

- A Case changed in a DO needs its amendment first, even when the CPO asks for the change on the DO: three amendments (#4838, #4861, #4868) came from reviews of one DO, each widening one assertion. The first amendment should have said "every row after identify", not two named rows.
- Counts alone are not human and agent parity: the result must carry the details the summary shows, and the summary is rendered from it.
- A `.github/` conf cannot travel through DO and promotion (the required `route` refuses a non-wire delivery), so its source lives under `engineering/` and a WIRE copies it.
- TC630 and the old TC41 are textual. The CPO's note stands: permanent protection should eventually show behavioural equivalence, not only source patterns.

## Lacked

- The real GitHub check names of reusable workflows (`<caller> / <called>` or the job's own name) are not yet established. The WIRE validation must show them before any ruleset migration.
- CHG4 GAP1 (a legacy Case) fails identically before and after this Change; it is not CHG39's.

## Longed For

One WIRE per Change (Owner's guidance, isolation gives clean signals): `github.yml` with its two reusable workflows, then `kaal-engineering.yml`, then the `.github` `engineering.conf`, each with the Owner's own go, then the ruleset step in two parts with a witness pull request.

## Closed

The Change is closed on its collector. Nothing is claimed about `main` before the promotion.
