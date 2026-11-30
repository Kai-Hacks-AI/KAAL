# C220 change

## Reason

Masterplan decisions 1 and 2 (confirmed 29 Nov): no KAAL-to-KAAL dev dependencies; C178 is option A with B. Controls owns plain Cases and must not depend on Testing; the register and the observed-RED judgment belong to Engineering's placement. On main the package has one dev dependency, `kaal-testing: 0.0.1`, used by `test/lane.mjs` (`runCases`) and `test/lib/judge-lane.mjs` (`compareExpectations`), and by the register `test/plan-register.json` (schema `kaal-testing/expected-failures@1`). T1729 and T1735 assert the dependency. T12 already holds that the Skill does not mention kaal-testing, and T1735 holds that it is no runtime dependency.

## PLAN

1. Record the intent I53, the Requirement F248 and the Cases T1889 and T1890 (plain `.test.mjs`), enduring and RED now.
   - T1889: no `devDependencies`, `peerDependencies` or `optionalDependencies` names a KAAL package; runtime dependencies name only Foundation or Hosting; no module of the package's scripts, library or tests imports another KAAL package.
   - T1890: `npm test` is Node alone (`node ...`, no lane, no register, no KAAL name); over made-up Cases a passing Case passes, a failing Case fails the run, and a Case a Change's own register lists is not run and is named as held elsewhere; no Case file is parked as `.red.mjs`; and `test/lane.mjs`, `test/lib/judge-lane.mjs`, `test/lib/changes-of.mjs` and `test/plan-register.json` are gone.
   - Both run GREEN against a scratch implementation (not committed): the four files removed, `F231`, `F232` and `F233` removed with them, the `test` script `node --test test/cases.test.mjs`, the dev dependency removed, T1729 amended: 98 GREEN, 0 RED. Without it the suite is 134 GREEN and these two RED. Mutations each caught: a dev dependency on a KAAL package (T1889, and T1729), an import of `kaal-testing` in a script (T1889), a peer dependency on another KAAL package (T1889), the test script back on the lane (T1890).
2. `00-changes/C220-.../planned-red.json` (schema `kaal-change/planned-red@1`, entries `{ id, reference }` with `reference: controls/C220`, as Change's planned-red contract defines it, which Engineering's placement lane (C57, #3289) reads) lists T1889 and T1890 (with the temporary mirror above). No script, workflow, record, flag or ruleset change in the PLAN. Core claimed T1891 and T1892 for this Change; they are not used.

## PLAN amendment of an existing Case (named here, not silent)

T1729 asserts today that the package's only dev dependency is `kaal-testing`. The DO changes that one line: the package has no dev dependency. The rest of T1729 is unchanged.

## What moves out, and where it goes

- **Moves to Engineering's placement (their PLAN, their Case home `engineering/controls/`):** the register and the observed-RED judgment. The lane runs the package's Cases through Testing, compares them to the register, and holds a PLAN's own Case RED while its Change is open. T1734 (the judge), T1735 (the lane) and T1736 (`changesOf`) test that machinery, so they move with it, rewritten for their new home and root. Their ids and what they hold stay.
- **Stays in the package:** the Cases themselves, in the Case form (`id`, `tests`, `title`, `run`) that Testing's runner and the package's own `test/cases.test.mjs` both read; the per-Change register (above), which replaces parking a red Case as `.red.mjs`.
- **Order:** Engineering's lane lands first, so that no PLAN Case is ever held by nobody. Only then the DO of this Change removes the package's lane.
- **The register is the Change's own (Owner, 29 Nov).** Expected RED sits in context, not in a central file. Each Change keeps one `planned-red.json` in its own folder; the PLAN adds to it, the DO removes from it, the ACT checks that it is empty, a hotfix gets no allowance, and a WIRE, a SYNC and a promotion never change it; `.red.mjs` parking retires. This PLAN's register is `00-changes/C220-.../planned-red.json` (T1889, T1890). The package's plain runner does not run a Case a Change registers; it names it as held elsewhere, and Engineering's lane (their C57, amended with this model) executes it, observes it RED and holds it while the Change is open.
- **The transition, step by step.**
  1. Today the package's lane reads the central `test/plan-register.json`. Until the DO, T1889 and T1890 are also listed there as a temporary mirror, because that lane reads nothing else. The Change register is the authority; the mirror leaves with the lane at the DO.
  2. Engineering's lane lands on `main` and reads the registers of the Changes. A PLAN of the package opened after that lists its Cases in its own Change's register and never parks them.
  3. The DO of this Change removes the central file, the package's lane and, as it turns T1889 and T1890 GREEN, their two entries from `00-changes/C220-.../planned-red.json`. Entries of any other open Change are in that Change's own register already, so nothing needs handing over.

## DO

Not authorized by this PLAN, and not before Engineering's lane for the package's Cases is on `main`. On its merge into the collector `kaal/controls/no-kaal-dependency`:

1. Remove `test/lane.mjs`, `test/lib/judge-lane.mjs`, `test/lib/changes-of.mjs` and `test/plan-register.json`; remove F231, F232 and F233 with T1734, T1735 and T1736 from the package (they are re-homed by Engineering); make `test/cases.test.mjs` skip, and name as held elsewhere, the Cases that a Change's `planned-red.json` lists; set the `test` script to `node --test test/cases.test.mjs`; remove the dev dependency and its entries in `package-lock.json`.
2. Amend the one line of T1729. T1889 and T1890 GREEN, the package suite GREEN under plain Node.
3. Evidence in `change.md`: what the package lost with the lane (the observed-RED check for its own PLANs, now Engineering's) and what it gained.

## Not here

The layout migration (a separate Change per the masterplan, which preserves dependencies), naming, and `skills/kaal-controls/scripts/registry.mjs` (a DEPRECATED shim that runs `git` itself, unpublished, with one caller, Engineering's `registry-run.mjs`; masterplan decision 4 says Hosting logic stays out of other packages, so moving its `filesAt` into Engineering is a small separate Change that Controls proposes to Engineering). No WIRE, flag, ruleset, workflow change or publish.

## Order and ownership

Controls owns this Change and the package side. Engineering owns the placement lane and the register. It queues behind the delivery promotions.

## DO evidence

Engineering's placement lane (C57) is on `main` (#3352) and holds the re-homed F231 to F233 and T1735 and T1736 in `engineering/placement/`. The package no longer holds `test/lane.mjs`, `test/lib/judge-lane.mjs`, `test/lib/changes-of.mjs` or `test/plan-register.json`, nor F231 to F233 with T1734 to T1736. The `test` script is `node --test test/cases.test.mjs`. The dev dependency on `kaal-testing` is gone from `package.json` and from the package's entry in the root `package-lock.json` (the workspace `kaal-testing` stays for the packages that use it). `test/cases.test.mjs` skips a Case that a Change's `planned-red.json` lists and names it as held elsewhere, and runs the rest. One line of T1729 changed, as the PLAN named: the package has no dev dependency. T1889 and T1890 are GREEN, their two entries left `planned-red.json`, and the package suite is GREEN under plain Node: 98 tests, 0 failing.

**What the package lost:** the observed-RED check of its own PLANs (a PLAN's Case held RED while its Change is open). It is now Engineering's placement lane, which reads the Changes' `planned-red.json`. Until a collector is synced with `main`, a Change on it that still keeps a mirror in the removed central file (C226, C229, C233, C234, C188) loses its mirror at this DO's promotion: its `planned-red.json` is the authority and is unchanged.

**What it gained:** a package suite that needs no other KAAL package, a lane that cannot disagree with the Change's own register, and a plain runner that never silently drops a held Case.
