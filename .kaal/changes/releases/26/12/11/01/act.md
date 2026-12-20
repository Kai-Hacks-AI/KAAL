# ACT - kaal-releases CHG10: a folder may declare a SYNC route beside its shipping route

This retrospective covers [CHG10](../../../../../../../packages/kaal-releases/02-changes/CHG10/plan.md): the PLAN [#4846](https://github.com/Kai-Hacks-AI/KAAL/pull/4846) and the DO [#4863](https://github.com/Kai-Hacks-AI/KAAL/pull/4863), both on main. Evidence stays in the Cases and in the DO record, not in this file.

## Liked

Engineering named the two gaps (one route per config, no way to tell a SYNC from main) before the PLAN, so it stayed small. Recognising a SYNC by a passed fact (`--sync`) kept the command free of Git and of content judgement, and the CPO's two DO findings were source reads that turned straight into negative Cases, each shown red on the previous head.

## Learned

- Letting a new route kind into an old matcher is where the holes were. `main` matched `any`, so a shipping route answered an explicit SYNC, and a nested config could add a looser route as long as it also tightened the ancestor's. Each kind needs its own matching rule, and "only tightens" has to hold in both directions of coverage.
- A permission Case is skipped as root; the new Cases here run everywhere, and every negative Case was run against the previous head to prove it fails there.
- I added Cases and REQ3 wording during the DO after the CPO review without a PLAN amendment first. The CPO approved the head, but the discipline says amend first; the invariants were already in the approved PLAN, the Cases made them testable.

## Lacked

- The `--sync` fact is computed by Engineering from Git, and the `release.conf` content (`any -> wire/* -> main` and `main -> kaal/**`) and its WIRE are still theirs, each with the Owner's own go. Until then the command governs nothing.
- The inventory-root symlink rule for `next` (CHG9) is still open, and `list [kind]`, closure and the CHG5 DO stay parked.
- The CHG10 debt marker in the approved `plan.md` still names TC20 and TC21, now GREEN; it dies with the Change.

## Longed For

One shared matcher and a small table of route kinds, so adding a kind later does not reopen the same two holes.

## Closed

CHG10 is closed. No WIRE, `release.conf`, ruleset, tag or publication was done or implied.
