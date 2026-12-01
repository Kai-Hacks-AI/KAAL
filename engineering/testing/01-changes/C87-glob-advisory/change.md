# C87 change

## Finding

Read on `origin/main` (1 Dec): `package-lock.json` has one `node_modules/glob` at `14.0.2` and a nested `node_modules/glob/node_modules/minimatch` at `11.0.9`; the top `node_modules/minimatch` is `11.0.1`. `package.json` `overrides` pin `glob` `14.0.2` and `minimatch` `11.0.1`. No source file imports `glob`. Alert 4 (`GHSA` advisory, medium): vulnerable range `>= 13.0.5, <= 14.0.5`, first patched `14.0.6`, manifest `package-lock.json`. `glob@14.0.6` declares `minimatch ^11.0.5`, and the override `11.0.1` is below it, so changing only the `glob` override would run the fixed `glob` on a `minimatch` that may lack the limit it relies on.

Tried in a throwaway copy outside the repository (workspace manifests only): with `overrides.glob` `14.0.6` and `overrides.minimatch` `11.0.9`, `npm update glob minimatch --package-lock-only --ignore-scripts` gives `glob` `14.0.6` and one `minimatch` `11.0.9`, and the nested `minimatch` entry disappears. No other entry changes in the part that matters (the throwaway copy lacks the real workspace tree, so the DO edits the real lock the same way and checks the whole diff).

## PLAN

1. The intent (`I55`): the coverage tooling Testing depends on resolves no package inside a known advisory range for `glob`, and the lock is the evidence of what resolves.
2. The requirement (`F186`): in `package-lock.json` every `glob` entry has a version outside `>= 13.0.5, <= 14.0.5`, every `minimatch` entry used by a `glob` entry satisfies that `glob`'s declared `minimatch` range, and the root `overrides` for `glob` and `minimatch` pin nothing below those (an override equal to or above the fixed version).
3. Cases, plain `.test.mjs` in their destination folders (the `C84` precedent):
   - `T438` (`testing/I55`, `F186`): each placed file equals its draft in `interface.md`.
   - `T439` (`testing/F186`): reads `package-lock.json` and the root `package.json`, with numeric version compares only, and fails with the names and versions that break the requirement. `KAAL_TESTING_DIR` and a root variable let a reference lock be read, as in the other Testing Cases.
4. The DO, after this PLAN is reviewed: set `overrides.glob` to `14.0.6` and `overrides.minimatch` to `11.0.9` in the root `package.json`, update the matching lock entries (`glob`, `minimatch`, drop the nested `minimatch`) with `npm update glob minimatch --package-lock-only --ignore-scripts`, place the two drafts, and run `npm ci` and the Testing package tests. Dependabot closes the alert on its own when the lock lands on `main`.
5. The ACT, a normal Testing ACT after the DO: the observed red of `T439` on `main` and its green on the collector are the evidence.

## Boundary with the other capabilities

- **Testing** owns the coverage tool and this Case.
- **Release / Engineering** own the root `package.json` and the lock files as operational files; this Change edits only the two `overrides` entries and the `glob` and `minimatch` lock entries, and says so.
- **Hosting** handles `cross-spawn` (alerts 5 and 6) in its own Change; the two Changes do not touch the same lock entries.
- No workflow, ruleset, schedule, WIRE or publication changes.

## Design questions

1. **Minimatch pin.** Moving the `minimatch` override to `11.0.9` is wider than the alert. Proposed: yes, because `glob` 14.0.6 declares `^11.0.5` and the override must not sit below it. The alternative is to drop the override and let `glob` pick its own; the override exists for a reason this PLAN does not know, so the PLAN keeps it and raises it.
2. **Case reads the lock, not the advisory feed.** The Case encodes this one advisory's range as data and checks the lock. It does not fetch an advisory database, and a new advisory is a new Change with its own Case.

## Residual risks, kept visible

- A semver range check done by hand covers only `x.y.z` versions; a prerelease version fails the Case on purpose, as unknown.
- The alert's `scope: runtime` label is Dependabot's: `glob` is a transitive dependency of the coverage tool only.
