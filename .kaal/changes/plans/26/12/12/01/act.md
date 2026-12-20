# ACT - kaal-plans CHG10, PLANS declares its consumer AGENTS.md

This retrospective covers [PLANS CHG10](../../../../../../../packages/kaal-plans/02-changes/CHG10/plan.md): the PLAN [#4975](https://github.com/Kai-Hacks-AI/KAAL/pull/4975) and the DO [#4986](https://github.com/Kai-Hacks-AI/KAAL/pull/4986). The build declares a consumer `AGENTS.md` (`kaalBuild.agents`) apart from the development file, and the consumer file links the delivered Skill. GAP1 and its change Case TC40 were kept through the DO and retire here, their history in the PRs above.

## Liked

PACKAGES' standard gave a declaration to adopt, so PLANS invented nothing: the Change was one file and one manifest field, after the two CPO holds on CHG8 had put the convention where it belongs. The delivered tarball holds the consumer text with no Pick advisory, observed in a scratch copy.

## Learned

- A SYNC that takes main's `requirements.md` can drop an index row the collector added: it dropped REQ16 (CHG9) and then REQ17 (CHG10). Check the index after every SYNC and restore the line in a separate amendment.
- A collector is created with `git push origin <base-ref>:refs/heads/<collector>`, never from a working branch.

## Lacked

REQ17 index row: its amendment [#4985](https://github.com/Kai-Hacks-AI/KAAL/pull/4985) is open until it merges. That Pick delivers the file is PACKAGES' to report; nothing here claims it. The eval definition (RH2, [#4982](https://github.com/Kai-Hacks-AI/KAAL/pull/4982)) pins the tarball of main before this Change and is re-pinned before any run. BLK1 and BLK2 of CHG8 are history. `test:changes` stays RED on the old C1 work (G2, G3, B1, B3, B4); misuse still exits 2 where SHARES says 3 (alignment held).

## Longed For

The eval re-pinned and approved, a run authorized by the Owner, and engineering's `KAAL plans` rows (WIRE needs Kai's go).

## Closed

The Change is closed on its collector once the REQ17 row is restored. Nothing is claimed about `main` before the promotion. No npmjs publication, ruleset, WIRE or migration was done.
