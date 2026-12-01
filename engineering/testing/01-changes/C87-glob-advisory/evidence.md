# C87 evidence

## Provenance

`origin/main` at `fcc036e0` (1 Dec), Node 22.23.4 in the sandbox. The Cases are plain `.test.mjs` files in their destination folders (the `C84` precedent); `KAAL_TESTING_DIR` points `T438` at a reference folder and `KAAL_LOCK_ROOT` points `T439` at a reference root.

## 1. What `main` has

`package-lock.json` resolves `node_modules/glob` at `14.0.2`; `package.json` `overrides` pin `glob` `14.0.2` and `minimatch` `11.0.1`; the top `node_modules/minimatch` is `11.0.1` and a nested `node_modules/glob/node_modules/minimatch` is `11.0.9`. The alert (read through the Dependabot API): `glob`, vulnerable `>= 13.0.5, <= 14.0.5`, first patched `14.0.6`, manifest `package-lock.json`, open.

## 2. RED on this PLAN tree (observed)

| Case | Tests | Result |
| --- | --- | --- |
| `testing/T438` | `testing/I55`, `F186` | RED: `I55.md is absent` |
| `testing/T439` | `testing/F186` | RED by assertion: `node_modules/glob 14.0.2` and `overrides.glob 14.0.2` are inside the advisory range (and the `minimatch` override below the declared range) |

2 RED, 0 GREEN, 0 import or syntax errors.

## 3. GREEN is reachable

A throwaway reference outside the repository: a copy of the workspace manifests with `overrides.glob` `14.0.6` and `overrides.minimatch` `11.0.9`, and the lock made by `npm update glob minimatch --package-lock-only --ignore-scripts` (it resolves `glob` `14.0.6` and one `minimatch` `11.0.9`). With the two drafts placed, `T438` and `T439` are GREEN against it. The reference is not the real lock: the DO edits the real lock the same way and checks its whole diff.

## 4. Can `T439` fail for the right reason

Eight single-edit variants of the reference lock or manifest, each run through `T439`:

| Variant | `T439` |
| --- | --- |
| `glob` at `14.0.5` in the lock | RED |
| `overrides.glob` `14.0.5` | RED |
| top `minimatch` `11.0.1` in the lock | RED |
| `overrides.minimatch` `11.0.1` | RED |
| `glob` `14.0.6-rc.1` (not a plain version) | RED, as unknown |
| no `glob` entry (a vacuous check) | RED |
| `glob` at `13.0.5` (the lower edge) | RED |
| `glob` at `13.0.4` (just below the range) | GREEN, the one boundary control |

## 5. What this evidence does not show

- It does not show the real DO: the reference is the author's own.
- It checks one advisory's range, written in the Case; it fetches no advisory data.
- It does not show that `c8` and its tests still run on `glob` `14.0.6`; the DO runs `npm ci` and the Testing package tests for that.

## 6. ACT (1 Dec)

Read on the Testing collector `kaal/testing/glob-advisory` at `3f65d07` (the DO #3539 merged, CPO approved), Node 22.23.4.

| Tree | `testing/T438` | `testing/T439` |
| --- | --- | --- |
| `origin/main` lock and `package.json` (read through `KAAL_LOCK_ROOT`) | not applicable (the drafts are not on main) | RED: `node_modules/glob 14.0.2` and `overrides.glob 14.0.2` inside `>= 13.0.5 and <= 14.0.5` |
| the collector | GREEN | GREEN |

The change to the operational files is two files: `package.json` (two `overrides` entries) and `package-lock.json` (11 insertions, 27 deletions; the nested `minimatch` entry is gone). `npm ls glob minimatch` on the collector shows `glob@14.0.6` and one `minimatch@11.0.9` (deduped). No workflow, ruleset, schedule, WIRE or publication changed. Dependabot alert 4 closes by itself when the lock lands on `main`; promotion is a separate step that waits for the Owner's go.
