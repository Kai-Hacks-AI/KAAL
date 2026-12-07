# ACT - Pick carries the dependencies a package bundles (CHG14)

This retrospective covers the PLAN [#4125](https://github.com/Kai-Hacks-AI/KAAL/pull/4125) and the DO [#4127](https://github.com/Kai-Hacks-AI/KAAL/pull/4127) on the collector `kaal/engineering/kaal-packages-chg14`. It repairs a gap found by BOOTS: Pick of a declared-build package that bundles a library was refused with `The selected path is not a regular file: node_modules/@kaihacksai/kaal-shares/AGENTS.md`, which blocked the BOOTS rc.0 DO.

## Liked

The route stayed hotfix-sized. The PLAN carried no implementation: a gap on REQ7 and one RED Case (TC31) that picks a fixture bundling a library, packs it, installs it and runs it. It failed on main with the error BOOTS reported. The DO is one function in `build.mjs`. Pick of BOOTS itself, with SHARES bundled from the vendored tarball, succeeds and selects the library's files. The CPO's two evidence amendments made the boundary explicit and tested: TC31 now also proves that a link inside the bundled library, the library as a link, a link in `node_modules` or the scope directory above it, and a `bundleDependencies` name that leaves `node_modules` are all refused with no handoff.

## Learned

- The first DO dereferenced links to copy the library. That passed the positive Case and was wrong: it would have brought outside content into the package. Both amendments were found by asking what the copy lets in, not whether the happy path works. Negative observations go into the Case before the fix, and the Case was shown RED against the old code.
- Anything that makes Pick accept something it refused must be argued from its refusals: the copy keeps every refusal and adds none.
- Collectors must be cut from a freshly fetched main. A stale remote-tracking ref produced a first collector without the CHG12 fix, which cannot be deleted or reset here, so the work moved to `kaal-packages-chg14`.
- CI cannot yet run the PACKAGES Cases that need the SHARES library: TC22 reads RED and TC23, TC18 and TC26 read UNKNOWN there, because CI installs only the repository root. Engineering's CHG5 installs the package's dependencies before the Observer runs.

## Lacked

Integrated evidence in CI. The whole suite is the only evidence for a change in Pick, and it takes several minutes, so it runs locally on Node 24. On the local merge of this collector with main (267e82ba, CHG13 and the Pick fix included) it is 46 tests, 45 pass, 0 fail and 1 skipped (TC18, UNKNOWN by design). Output: `/mnt/project-files/packages/chg8/full-suite-chg14-integrated-2026-12-06.txt`.

## Longed For

The promotion of this collector, so that BOOTS can Pick with its bundled SHARES for rc.0, and Engineering's CHG5 so that CI shows the same result.

## Closed

The repair is closed on its collector. Nothing is claimed about `main` before the promotion. No npmjs publication, ruleset or WIRE was done.
