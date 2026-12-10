# ACT - Confirm verifies destination observations and bind checks the source before publication (CHG10 DO)

This retrospective covers the PLAN amendment [#4174](https://github.com/Kai-Hacks-AI/KAAL/pull/4174) and the DO [#4200](https://github.com/Kai-Hacks-AI/KAAL/pull/4200) on the collector `kaal/engineering/kaal-packages-c10`. The DO covers GAP1 (Confirm per destination) and GAP2 (bind before publication). It is DO authorization only: nothing was published, and no WIRE, permission or ruleset changed.

## Liked

The contract stayed generic and registry-independent. Confirm reads observation files, which are the `detail` of HOSTS `destination read`, and judges each expected destination from the consumer policy. Version, integrity and channel are named separately, and the worst result wins. `bind` re-Picks the exact tree of a release tag and compares identity (version and digest) apart from tarball integrity; it changes nothing. HOSTS realizes the technical reads, so PACKAGES holds no npmjs semantics. TC28 (six tests) and TC29 are GREEN.

## Learned

- Expected destinations come from the consumer policy, never from the supplied observations. TC28 proves that omitting an expected destination yields UNKNOWN, not PASS (CPO, #4174).
- The observation options with zero observations first fell through to the local Confirm and could not return UNKNOWN. A regression Case was shown RED against the previous commit and GREEN after the fix (CPO, #4200). Routing is now by option, not by observation count; mixing with `--destination` or `--dist-tag` is a usage error.
- A Case or requirement change in a DO needs a narrow PLAN amendment first.

## Lacked

- Supplier evidence. TC18, TC24, TC25 and TC27 stay UNKNOWN until a consumer supplies reports (TC26 as well in CI). The whole suite on Node 24 is 59 tests: 55 pass, 0 fail, 4 skipped. Output: `/mnt/project-files/packages/chg8/full-suite-chg10-do-2026-12-06.txt`.
- The CI check "KAAL tests - verify packages" on #4200 shows 0 RED and 5 UNKNOWN (the supplier-report Cases), as on earlier heads. It is not a required check.
- A real destination read. HOSTS DO #4180 is the realization; Confirm has only been run against observation fixtures.

## Longed For

HOSTS on main with `destination read`, the promotion of this collector, and Kai's explicit go before any publication. BLK1 to BLK3 (protected and immutable release tags, verified delivery) remain open.

## Closed

The DO is closed on its collector. Nothing is claimed about `main` before the promotion. No npmjs publication, ruleset, permission or WIRE was done.
