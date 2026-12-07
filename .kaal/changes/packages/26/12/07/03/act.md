# ACT - A package declares itself a KAAL package, and PACKAGES lists the declared ones (CHG17)

This retrospective covers the PLAN [#4222](https://github.com/Kai-Hacks-AI/KAAL/pull/4222) and the DO [#4247](https://github.com/Kai-Hacks-AI/KAAL/pull/4247) on the collector `kaal/engineering/kaal-packages-chg17`. It follows Kai's decision (12-07) that a package registers itself through a declaration in its own manifest, defined by PACKAGES, so that KAAL and other packages can sit side by side and CI needs no edit per package.

## Liked

The declaration is minimal and open: the manifest key `kaal`, a plain object, so later keys can extend it without a new declaration. `kaal-packages list <dir>` only reads. It reports the declared packages directly under the directory (name, version, folder, in stable order) as a SHARES result, so adding a package changes no list and no workflow. The CPO approved the PLAN as consumer-owned declaration with PACKAGES discovery machinery and kept CHG17 independent of the build proposal that was later closed. TC34 (the change Case) went from RED 2 of 2 to GREEN, and REQ16 got its enduring target Case TC36, which also shows that Pick still picks a package that declares itself.

## Learned

- A malformed declaration is a finding (FAIL) and takes precedence over an unreadable manifest (UNKNOWN), as the CPO put it for unrelated evidence: an established FAIL stands.
- Three Changes (CHG15, CHG16, CHG17) were planned at once against the same dispatcher. The closed build verb (CHG16) cost nothing because the PLAN carried no implementation, and the other two stayed independent as the CPO required.
- A DO on a collector that lacks a sibling's DO cannot know the sibling's command contract. The CPO's review caught that `list` and `bind` must also answer `help` and report a misuse like the other four commands.

## Lacked

- Conformance of `list` and `bind` with the CHG15 command contract (help and misuse). It cannot be done on this collector, which does not have CHG15 yet. The plan is a narrow amendment into this collector once the CHG15 collector is promoted, with one dispatcher that has all six commands, so that the SYNC merges cleanly. It is not started.
- Integrated evidence on main. The whole suite on Node 24 on this collector is 64 tests, 60 pass, 0 fail, 4 skipped (TC18, TC24, TC25, TC27, UNKNOWN by design): `/mnt/project-files/packages/chg8/full-suite-chg17-do-2026-12-07.txt`. It needs to be run again after the promotions and the SYNC.

## Longed For

The promotion of the CHG15 collector, the amendment, then the promotion of this collector, and Engineering's use of `list` in CI.

## Closed

The Change is closed on its collector, with the amendment above still owed before promotion. Nothing is claimed about `main`. No npmjs publication, ruleset or WIRE was done.
