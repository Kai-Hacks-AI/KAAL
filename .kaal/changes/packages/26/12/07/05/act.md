# ACT - A single-Skill package distributes its content inside the Skill (CHG19)

This retrospective covers the PLAN [#4261](https://github.com/Kai-Hacks-AI/KAAL/pull/4261) and the DO [#4277](https://github.com/Kai-Hacks-AI/KAAL/pull/4277) on the collector `kaal/engineering/kaal-packages-chg19`. It follows the Owner's product principle (12-07): a package that delivers a single Skill contains all its distributed capability-specific content inside that Skill, and only essential package metadata and distribution files sit outside.

## Liked

The principle became two small, testable behaviours. Pick reports, for a package with exactly one Skill, which selected paths lie outside the Skill and are not essential metadata (`distribution.outside`), and the verdict does not change (detect first, prevent later). For a single-Skill package, Pick moves each declared bundled dependency into `skills/<name>/node_modules/` and drops it from the package-level bundle and dependency lists, so the Skill copied alone resolves it. This answered GUARDS BLK2. TC39 and TC40 went from RED to GREEN, and REQ17 got its enduring target Case TC41, which runs Pick, Pack, install and the Skill copied alone. The CPO's review sharpened the PLAN: a package-root `AGENTS.md` is essential metadata, and no shared layout or declaration is prescribed for several Skills before a real example exists.

## Learned

- npm bundles only at the package level, so Pick has to place the dependency inside the Skill and also remove it from the manifest's `dependencies`, or a consumer's install asks the registry for it.
- The distribution standard is clearer as two dimensions (what is in `dist`, and the total), which CHG20 now carries as two conformance suites.

## Lacked

- Promotion to main, and the stricter standard. Bundled dependencies stay transitional here. CHG20 introduces the ordinary-dependency rule.
- Integrated evidence on main. The whole suite on Node 24 on this collector is 63 tests, 59 pass, 0 fail, 4 skipped: `/mnt/project-files/packages/chg8/full-suite-chg19-do-2026-12-07.txt`. It needs to run again after promotion.

## Longed For

Promotion of this collector, then the CHG20 suites that make the standard a check against any package.

## Closed

The Change is closed on its collector. Nothing is claimed about `main`. No npmjs publication, ruleset or WIRE was done.
