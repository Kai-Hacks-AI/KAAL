# ACT - SHARES CHG1, one result contract for KAAL commands

This retrospective covers [SHARES CHG1](../../../../../../../packages/kaal-shares/02-changes/CHG1/plan.md): the PLAN [#3993](https://github.com/Kai-Hacks-AI/KAAL/pull/3993), the amendments [#4002](https://github.com/Kai-Hacks-AI/KAAL/pull/4002), [#4006](https://github.com/Kai-Hacks-AI/KAAL/pull/4006) and [#4007](https://github.com/Kai-Hacks-AI/KAAL/pull/4007), and the approved DO [#3997](https://github.com/Kai-Hacks-AI/KAAL/pull/3997). It delivers the common command contract that GUARDS #3983 and CONTROLS #3988 would otherwise have duplicated.

## Liked

One small package carries the whole contract: exit codes 0 PASS or completed judgement, 1 FAIL, 2 UNKNOWN, 3 ERROR; one result line with execution (`COMPLETED` or `ERROR`), evidence outcome (`PASS`, `FAIL`, `UNKNOWN`) and judgement conclusion kept apart; required `diagnostics`; an opaque `detail` that carries a capability's own evidence unchanged; a conformance check and one common `help`. Its independence is verified on the shipped source, and it was used from a packed tarball in a fresh consumer without npmjs, so there is no bootstrap cycle. The CPO's reviews made it sharper at each step: the producing capability owns the validity of domain evidence, gap Cases verify their own delta and never run a target Case, an exit code alone cannot say PASS, and a result that is malformed never succeeds. Real `kaal-tests observe` output (on main) travelled as `detail` byte for byte.

## Learned

- FAIL and FAILED were confusable, and exit 0 was ambiguous between PASS and a completed judgement. Disjoint words per dimension (execution `COMPLETED`/`ERROR`, evidence `PASS`/`FAIL`/`UNKNOWN`) and a kind-aware inverse `outcomeOfExit(code, kind)` settled both. Name the dimension before naming the value.
- Strictness is a requirement, not an implementation detail: coercing `["PASS"]` to a string, and accepting an absent `diagnostics`, only surfaced in review. Negative Cases for malformed input belong in the first PLAN.
- Any Case or requirement change in review goes through a narrow PLAN amendment first. Four amendments cost little because each was one paragraph and a few Cases.
- A `Branching` failure right after a push or an auto-merge event is usually a superseded cancelled run; check that a newer run passed before acting. Merging the collector into a DO branch that fell behind kept the CPO approval.
- The observer pipeline check was a one-off local run, not a Case, because a SHARES Case may not reach another package.

## Lacked

- No Skill beside the library (not required for rc.0). A portable Skill following LASER (`skills/kaal-shares/SKILL.md` with `libs/`) is a later increment.
- Registered versus standalone help equivalence (`kaal guards help` against `kaal-guards help`) is BOOTS verification and has no Case yet.
- No consumer has adopted the contract yet: GUARDS, CONTROLS, TESTS, REVIEWS, HOSTS and PACKAGES align by reference in their own Changes.
- Nothing is on `main` and nothing is published; no CI checks named `KAAL shares` exist.

## Longed For

Promote SHARES, then let the consumers drop their local exit-code copies and use the contract. Then a Skill with the library, BOOTS verifying help equivalence, and Ship and Confirm for `0.0.1-rc.0` on `next` after Kai's go.

## Closed

The Change is closed on its collector. Nothing is claimed about `main` before the promotion. No npmjs publication, ruleset or WIRE was done.
