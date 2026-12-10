# ACT - kaal-changes: a minimum base a consumer can run, with a self-check that cannot pass on missing Cases

This retrospective covers [CHANGES CHG7](../../../../../../../packages/kaal-changes/02-changes/CHG7/plan.md): the PLAN [#4632](https://github.com/Kai-Hacks-AI/KAAL/pull/4632), its amendment 1 [#4645](https://github.com/Kai-Hacks-AI/KAAL/pull/4645) and the DO [#4650](https://github.com/Kai-Hacks-AI/KAAL/pull/4650). It follows Kai's rules that every package has `kaal-<name> verify self` (12-08) and that an executable lives in the Skill's `scripts/` (12-07).

## Liked

REQ10 to REQ13 stay small: a command that speaks the SHARES contract, a `verify self` that runs what the Skill ships, and a Skill that carries its own libraries. The Cases K1 to K7, TC1 and TC3 only changed their import path, so what they verify did not move. `check` stays facts only: with no Change found it is UNKNOWN, never PASS.

## Learned

- A PLAN that moves a Skill must name every Case that reads its path. Amendment 1 existed because the first PLAN named only some of them.
- A self-check that runs whichever Case files remain can pass on nothing. `verify self` now carries the list of Cases it expects and is UNKNOWN (exit 2) when a Case file or a Case is missing or did not run ok. The CPO asked for this in review, and two shipped Cases cover it.
- Emitted files are not a build. The first DO evidence showed `tsc` errors from a missing `@types/node` in the local setup; the review asked for a clean build, and the evidence is now `tsc` exit 0 with the pinned types, plus the built Skill running `verify self` alone.

## Lacked

The rest of the package structure is not here: the built `dist/AGENTS.md`, the release record on main and the old Change ids. The Cases still skipped (C1 G2 and G3) wait for real consumer and rehearsal evidence. No listing command for open Changes exists yet; CHG6 states it in REQ9.

## Longed For

Promote CHG7, then the CHG8 DO (the `change.md` record), which touches the same `check` and identity reading. A later PLAN adds a command surface for the CHG6 listing.

## Closed

The Change is closed on its collector `kaal/engineering/kaal-changes-base`. Nothing is claimed about `main` before the promotion. No npmjs publication, ruleset or WIRE was done.
