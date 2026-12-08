# PLAN - CHG23, test shape and layout

## Intent

Kai (12-08) picked the PACKAGES clean-up sequence, step 2. Today a Case pays for everything: 23 of 33 files run `fixtures/pick-pack.mjs` `setup()` (`npm ci`, `npm pack` and an install, about 45 s each), whatever they test, and the whole suite is run to check any change. Kai rejected the earlier "build once, pick all tests" design (#4331): Cases are scoped by what they test, and a run picks the scopes the change touches.

Two things change, both without touching Pick, Pack, Ship or Confirm, so the rc.0 builds of HOSTS, SHARES and GUIDES are unaffected:

1. **Layout.** The package follows the folder layout Kai set: `00-strategy`, `01-backlog`, `02-releases`, `03-changes/CHGnn` (today `02-changes`).
2. **Test shape.** A Case belongs to one scope and sets up only what its target needs. One end-to-end Case, the independent install (T6), stays alone in its own directory, out of the everyday run.

This is the first Change to use the layout. HOSTS rc.0 keeps its current bridge and is not touched.

## Layout

```text
packages/kaal-packages/
├── 00-strategy/
├── 01-backlog/
├── 02-releases/        nested SemVer, for example 0/0/1/rc.0/ (RELEASES owns it, see BLK1)
├── 03-changes/CHGnn/   was 02-changes
├── 10-intent/ 11-requirements/ 12-architecture/ 13-source (later) 14-operations/ 20-learnings/
```

`02-changes` becomes `03-changes`, content unchanged. `00-strategy` and `01-backlog` hold what is already written elsewhere in the package (the strategy sentences of `10-intent`, the backlog of this PACKAGES thread); nothing new is invented. `20-learning` (singular, a leftover) is folded into `20-learnings`. `02-releases` is created by RELEASES, not by this Change.

## Scopes

| Scope | Where the Cases live | What a Case may use | CI row |
| --- | --- | --- | --- |
| Solution | beside its target in `11-requirements/` | the fixture of its tier (below) | one per tier |
| Change | `03-changes/CHGnn/` | the same fixtures | with its Change |
| Release | `02-releases/<version>/` | the packed artifact | RELEASES' concept |
| End to end | `11-requirements/e2e/` | real `npm ci`, `npm pack`, install | its own, run by the station |

Tiers of the solution Cases, by what the target needs:

| Tier | Starts from | Used by |
| --- | --- | --- |
| files | the repository files only, no install | standard checks, REQ text Cases |
| pick | a small committed fixture package, Pick run from the source | REQ1, REQ3, REQ6 and the build Cases |
| pack | a prepared handoff and `dist` fixture, no Pick | Pack Cases (T2, T3, T7) |
| deliver | a fixture tarball and receipt against a fake destination or registry | Ship and Confirm Cases (T4, T5) |
| e2e | a real build, pack and install | T6 only |

`node --test <scope>/` runs one scope, concurrently. The tiers are directories of fixtures, not a manifest: no `suite.json`, no global setup, no registry of Cases.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-layout.md) | `02-changes`, `20-learning` and `20-learnings` side by side, no `00-strategy`, `01-backlog`. | `03-changes` holds every Change folder, no `02-changes`, one `20-learnings`. |
| [GAP2](gaps/GAP2-scoped-cases.md) | A Case imports whichever fixture it likes; T6 sits among the everyday Cases. | A Case imports only the fixture of its tier (`pick-pack.mjs` `setup()` is e2e only), and T6 sits in `11-requirements/e2e/`. |

Change Cases: [TC53](gaps/GAP1-layout.case.test.mjs) and [TC54](gaps/GAP2-scoped-cases.case.test.mjs). Both are executable and RED until the DO.

## Need (a block, not a solution)

| Block | Need | Owner |
| --- | --- | --- |
| [BLK1](blocks/BLK1-releases-folder.md) | `02-releases` with nested SemVer folders, defined and owned by RELEASES. | RELEASES |

The DO does not write into `02-releases`. It moves nothing there. The folder is created when RELEASES defines it. CI row selection by changed path (Engineering's KAAL packages workflow, step 8) is a later need, and WIRE stays with Kai's go.

## Scope

PLAN only. The DO moves folders with `git mv`, splits `pick-pack.mjs` into one fixture per tier (the current functions are reused, not rewritten), re-points the Case imports, and moves T6 into `11-requirements/e2e/`. It does not touch Pick, Pack, Ship, Confirm or the receipt format. It does not retire the Ship and Confirm Cases (C8 `G1`/`G2`, C10 `GAP1`/`GAP2`, C13, C14, CHG19): their behaviour is promoted into requirement Cases in the Confirm step, and they go then.

Evidence for the DO: the whole suite before and after (Case count, 55 expected, and time), and Pick and Pack digests for SHARES, HOSTS and GUIDES unchanged. No publication, WIRE, permission or ruleset change.

## Amendment 1

TC53 named CHG22 as a Change folder that must have moved. CHG22 is on its own collector and not on main, so on this collector it does not exist. TC53 now names CHG23 and C8, which exist on main. When CHG22 reaches main, its Cases (TC51 `kept` paths) are updated to the new layout in the SYNC amendment.

## Amendment 2

The DO measured the suite before building anything finer: setup is about 4.5 s, and `pack` is about 47 s, because it verifies the tarball with one `tar` process per file. So this Change **defers the finer tiers**: the prepared handoff fixture for the pack tier and the fake destination or registry for the deliver tier are not built, and neither the `files` tier nor a separate `pick` tier is split out. The source tier (`fixtures/source.mjs`) is the only tier built, and T6 is the only end to end Case. Building the finer tiers is low-value fixture work until the measured bottleneck is addressed, which CHG24 does (Pack's one-pass check and a tarball made once). They can be planned again afterwards, if a measurement still shows a need.

The Pick and Pack evidence for this Change is part of the DO, not left to the ACT: `/mnt/project-files/packages/chg23/pick-pack-before-2026-12-08.txt` and `pick-pack-after-2026-12-08.txt`.
