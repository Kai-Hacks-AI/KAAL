# release/C221: the workflow-names Case owns its five names and no longer reads the live baseline

## Reason
The check 4 removal WIRE (#3287, withdrawn) was content-correct and red: the carried Case release/T1403 (release/C124) reads the live CTL36 baseline and asserts it holds five entries, so the shrink from 5 to 4 gives `4 !== 5`, and Engineering, Workspaces and Guard fail on it (`pull/T34` fails only because it requires T1403 to be logged as a success). Only T1403 reads the baseline this way; T1405, which shares the fixtures, and release/T1860 to T1864 pass. The same Case blocks every later CTL36 shrink (checks 1, 2 and 5). A Case about the ratchet's arithmetic should not depend on how far the real ratchet has shrunk. The gap is Release's: the DO of release/C215 ran the Cases that read the declaration and the judge, not every Case that reads the baseline file. Reported in `/mnt/project-files/release/check-4-wire-blocked-by-t1403.md`.

## The contract
- **T1403 judges a list of its own.** The line that reads the live baseline is replaced by the five names the baseline held when release/C124 landed, written in the Case: `branching-audit.yml`, `change-isolation.yml`, `ci.yml`, `lineage-synchronization.yml`, `promotion-source.yml`, each as `.github/workflows/<file>:generic-name`, sorted. Every assertion after that line stays as it is: the five are all `:generic-name`, today's five pass, a sixth fails as new, a rename passes and shrinks, a growing baseline fails, a missing accepted baseline is UNKNOWN. The imports that are no longer used (`readFileSync`, `baselineFile`) go. Nothing else in the file changes.
- **The live baseline is still guarded, by the right Case.** T1895 states what is true of the real file at every size: a sorted list, no duplicate, every entry `<path>:generic-name`, every path under `.github/workflows/`. It asserts no length.
- **No other Case changes.** T1405 and fixtures.mjs stay.
- **Order.** This Change, then promotion, then the check 4 removal WIRE is raised again byte-equal (same five paths, same content), with a base SHA and blob table updated in its body.

## Case (executable draft, RED today)
`T1895.red.mjs` in this folder; the DO renames it to `T1895.test.mjs` unchanged.
- T1895: T1403's text does not read `baselineFile` or the live file, it carries the five names, and the live CTL36 baseline is a sorted list of unique `.github/workflows/<file>:generic-name` entries. Red today: T1403 reads `baselineFile`.

## DO
Replace the one reading line in T1403 with the fixed list, drop the two unused imports, rename T1895. Nothing else. Run T1403, T1405 and T1895 after, and the full Case list that names `baselineFile`.

## Not in this Change
No WIRE, no baseline, ruleset, flag or credential change, no change to the control or its judge. No other Case.

## Design: split and overlap
Split from release/C216 (the retirement) on purpose: it changes a carried Case of release/C124, which Case discipline holds for a reviewed PLAN. Overlaps release/C124 in that one Case.
