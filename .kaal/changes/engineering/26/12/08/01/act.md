# ACT - Engineering CHG17: the GUIDES workflow gets SHARES from a verified tarball and supplies the block report

This retrospective covers [CHG17](../../../../../../../engineering/.kaal/02-changes/CHG17/plan.md): the PLAN [#4342](https://github.com/Kai-Hacks-AI/KAAL/pull/4342) and the DO [#4345](https://github.com/Kai-Hacks-AI/KAAL/pull/4345). The source `engineering/.kaal/wiring/workflows/kaal-guides.yml` now Picks and Packs the base commit's SHARES with PACKAGES (`--tool-tarball`), installs the verified tarball into kaal-guides, places its `dist/` only when it holds one, observes SHARES and TC7 and hands both reports as one array to `KAAL_OBSERVER_REPORT`. No `tsc`.

## Liked

The step was run as written, locally, before it was proposed: Pick and Pack take about 60 s, guides verify exits 0 with 13 GREEN and a complete report. TC34 (4 of 4) and TC32 (3 of 3) are GREEN.

## Learned

- A SHARES-only pull request skips the guides job, so a green `verify kaal-guides` there says nothing about the compile step. The breakage would have appeared on the next guides change.
- TC16 (`CHG3 is delivered`) reads an Observer report of GUIDES' own TC7. The workflow had never supplied one, so every guides-touching pull request was UNKNOWN (exit 2). The supplier fix and this fix are one Change.
- Both supplier layouts were run (CPO ask on #4345). With today's base, 13 GREEN. With the SHARES CHG4 DO head (`3519f7f4`, no `dist/`, the library in the Skill) Pick, Pack, install and both observations work and no `dist/` is placed; guides TC7 is then RED and TC8 and others follow (8 GREEN, 5 RED) because `kaal-shares check` no longer exists there (`verify result`, `verify self`). The workflow is not the cause: kaal-guides must adopt SHARES' new command before SHARES CHG4 is promoted.

## Lacked

- The installing WIRE (separate Owner GO) has not been done, so main's `.github/workflows/kaal-guides.yml` is still the old one. Until then a guides-touching pull request stays UNKNOWN on main.
- Windows and macOS are not covered (Linux job only, as before).

## Longed For

A GUIDES Change that adopts SHARES' `verify` commands, in step with SHARES CHG4's promotion; then the WIRE, and the first live run on a guides-touching pull request.

## Closed

The Change is closed on its collector. Nothing is claimed about `main` before the promotion. No `.github` file, ruleset or required check was changed.
