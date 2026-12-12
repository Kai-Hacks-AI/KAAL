# ACT - kaal-plans CHG9, the PLANS command answers help

This retrospective covers [PLANS CHG9](../../../../../../../packages/kaal-plans/02-changes/CHG9/plan.md): the PLAN [#4957](https://github.com/Kai-Hacks-AI/KAAL/pull/4957) and the DO [#4963](https://github.com/Kai-Hacks-AI/KAAL/pull/4963). `kaal-plans help`, `--help` and `-h` print plain text and exit 0. GAP1 and its change Case TC38 were kept through the DO and retire here, their history in the PRs above.

## Liked

The Change was one command behaviour, and the CPO's review judged the help by use as well as by Case: TC37 checks only that help exists and names the command and SHARES, so its usefulness is a human review.

## Learned

- Cut the collector from a base branch with `git push origin <base-ref>:refs/heads/<collector>`, never from the working branch: pushing the working branch put the PLAN on the collector unreviewed. A rule blocks rewriting or deleting it, so the work moved to a collector with a new name (`kaal-plans-chg9-help`) and the first one (`kaal-plans-chg9`) is abandoned.
- A Change stacked on an unpromoted collector carries that collector's commits until it is promoted.

## Lacked

Observer evidence for a plan is a separate composition question for the consumer. Misuse still exits 2 where SHARES says wrong usage is 3 (alignment held). BLK1 and BLK2 of CHG8 are UNKNOWN. No eval definition exists. `test:changes` stays RED on the old C1 work (G2, G3, B1, B3, B4).

## Longed For

The consumer AGENTS.md convention once PACKAGES CHG31 is on main, a packed tarball that holds `skills/kaal-plans/`, then the PLANS eval definition.

## Closed

The Change is closed on its collector. Nothing is claimed about `main` before the promotion. No npmjs publication, ruleset, WIRE or migration was done.
