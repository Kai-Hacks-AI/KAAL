# ACT - PACKAGES Pick builds again with SHARES bundled from a local tarball

This retrospective covers the fix [#4089](https://github.com/Kai-Hacks-AI/KAAL/pull/4089) on the collector `kaal/engineering/kaal-packages-c12`. It has no PLAN or DO of its own: it repairs a defect that the CHG8 DO introduced on main, found by the BOOTS thread when every Case that builds BOOTS through PACKAGES failed.

## Liked

The Case that caught it already existed. TC8 (REQ7, declared build) was RED on main with exactly the reported error, so the fix needed no new Case and no Case change. The change is one function: Pick takes the pinned version of a `file:` dependency from the tarball name and checks everything else as before. Mismatched and missing toolchain members are still refused, and TC8 and TC10 ran GREEN afterwards.

## Learned

- CHG8 bundled SHARES with a `file:` spec, and Pick's toolchain check treated the spec as a version. The DO ran only the Cases of its own Change (TC22, TC23, TC4, TC5, TC26) and missed the regression in TC8. A DO that changes `package.json` dependencies must run the whole PACKAGES suite before it is pushed, not only its own Cases.
- A bundled library that the tool itself uses is in the toolchain check too, because toolchain directories are copies of PACKAGES' own installed dependencies. Pinning it by tarball name keeps the check and the existing Case.

## Lacked

Nothing on the promotion path runs the whole PACKAGES suite. The suite is slow (each Case builds a package, about a minute), so it runs in CI only. A regression in one requirement Case reached main with an approved DO.

## Longed For

The promotion of this collector, so that BOOTS can Pick again for rc.0.

## Closed

The repair is closed on its collector. Nothing is claimed about `main` before the promotion. No npmjs publication, ruleset or WIRE was done.
