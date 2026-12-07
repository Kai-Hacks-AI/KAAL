---
id: CHG11
guid: ebec137d-99ca-46b8-9a98-3367b2356ce6
---

# PLAN - kaal-tests: verify a target folder, concurrently

## Why

Engineering has to verify the right Cases at each station. Today `verify <package-dir>` walks the whole package and runs its Cases one after the other, which takes about 15 minutes on PACKAGES. Choosing Cases from lists, or with scheduling of our own, would add machinery that the folder structure already makes unnecessary.

## Move: current to intended

The folder structure already separates a Change from the Solution: a Change's Cases live in `02-changes/CHG<n>/`, the solution's Cases sit beside their requirements. So a Case is selected by where it is, and `verify` takes that folder as its target.

- **`kaal-tests verify <target>`, where the target is a folder path,** verifies every Case under that folder and prints one `kaal-tests/observer@1` report. A whole package, the solution scope (`packages/<pkg>/11-requirements`) and one Change (`packages/<pkg>/02-changes/CHG<n>`) are all just folders. There are no lists, no configuration and no new report field.
- **The Cases run concurrently,** through node:test's own concurrency and nothing of our own: no scheduler, no pool. The DO decides the number, which is never below two, so that a pair of Cases that wait for each other cannot deadlock a small runner.
- **The report does not depend on the order in which Cases finish.** Cases are listed in path order, and each outcome is exactly what the same Case gets from `verify <guid>`.
- **Nothing is lost.** The existing meaning of `verify <package-dir>` stays: no Case found is incomplete and never a pass, a Case without a guid and a duplicated guid are UNKNOWN and not-run, a RED Case that ran completely is complete, and the exit goes through SHARES.
- **The consumer picks the target.** Engineering chooses the folders for each station: main and promotions verify the solution folders, and a collector adds the folder of its own Change. A finished Change simply stops being picked. TESTS does not know stations.

## What this Change contains

- [REQ21](../../11-requirements/REQ21.md) with its target Case beside it (a scoped target holds only its own Cases, two Cases that wait for each other both finish, the report is in path order and equals the serial one).
- [GAP1](gaps/GAP1-verify-a-target-folder.md) (target REQ21) with its own change Case on a different fixture (a Change folder and an empty folder). Both Cases are RED today.

## Depends on

The promotion of CHG9 and CHG10, which this DO builds on (`verify` with a subject, exits through SHARES). The PLAN needs no supplier block.

## Out of scope

Wiring `verify <target>` into any station or workflow (Engineering, and a separate Owner authorization), a change to `observer@1`, `observe` and the BL1 items. No DO is authorized.
