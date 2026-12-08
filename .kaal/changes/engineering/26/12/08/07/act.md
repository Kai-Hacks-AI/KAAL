# ACT - Engineering CHG26: required checks have fixed names, and every KAAL workflow row reports truthfully

This retrospective covers [CHG26](../../../../../../../engineering/.kaal/02-changes/CHG26/plan.md): PLAN [#4415](https://github.com/Kai-Hacks-AI/KAAL/pull/4415) with amendments [#4420](https://github.com/Kai-Hacks-AI/KAAL/pull/4420), [#4426](https://github.com/Kai-Hacks-AI/KAAL/pull/4426), [#4431](https://github.com/Kai-Hacks-AI/KAAL/pull/4431) and [#4436](https://github.com/Kai-Hacks-AI/KAAL/pull/4436), and the DOs [#4417](https://github.com/Kai-Hacks-AI/KAAL/pull/4417), [#4429](https://github.com/Kai-Hacks-AI/KAAL/pull/4429) and [#4439](https://github.com/Kai-Hacks-AI/KAAL/pull/4439). The source `engineering/.kaal/wiring/workflows/kaal-hosts.yml` has fixed row names, a decision and a result for every row, a strict `verify hosts` on `test:source`, and the non-required `planned hosts changes` and `planned hosts releases` rows over whole folders. `engineering/.kaal/wiring/workflows/standard.md` is the Engineering workflow standard, held by TC46.

## Liked

- The standard is owned by Engineering, beside the workflow sources, and a permanent Case (TC46) reads every `kaal-*.yml`, so a workflow cannot arrive without it. TC45 and TC47 run the workflow's own blocks (the evidence check, the planned check, identify) on synthetic input; removing the totals comparison or the unexplained-exit rule turns them RED.
- One value serves both readers: each row writes its summary and its JSON output from the same data, so the outcome cannot differ between a person and an agent.
- The planned verb let planned RED and UNKNOWN be visible per Change without ever blocking a pull request.

## Learned

- A report must reconcile with the runner's own totals, and an exit code that no Case explains is ERROR, never PASS. The CPO's reviews found four such holes one after the other (a nonzero runner exit with complete counts, fabricated counts for the installed rows, unvalidated exclusions, a vacuous empty scope).
- Splitting by `gaps/` and `blocks/` was too narrow and mixed change Cases with solution Cases. Change Cases and solution Cases are distinct; the scope is whole folders, labelled by subfolder name.
- An empty scope is established by the workflow from the folders, not by a marker asked of each package, and JUnit is only an internal report format used to tie each Case to its file.
- A Case change in a DO needed a narrow PLAN amendment each time (three times here). Starting from the folder layout would have avoided two of them.

## Lacked

- `kaal-engineering.yml` is not yet on main (CHG22 promotion), so its fixed names (item 9) are not done; this ACT closes the hosts part only.
- The installed rows report `counts: null` until the supplier's self test reports Cases (a bounded exception in `standard.md`). `kaal-guides.yml` and `kaal-tests.yml` are listed as transitional in TC46.
- HOSTS and GUIDES must adopt the matching `test:source`, `test:changes` and `test:releases` scopes (HOSTS CHG9 amendment 7, the GUIDES amendment) before the WIRE, so the file count in the workflow agrees with the package's discovery. No live run exists.

## Longed For

A cron sweep of the full three-operating-system run (backlog only), and a shared reporter so that every package's installed self test states its Case counts.

## Closed

The hosts part of the Change is closed on its collector. Nothing is claimed about `main` before the promotion. No `.github` file, ruleset or required check was changed. The installing WIRE needs the Owner's go on the exact pull request, and making any row required (including `prepare hosts`) is a separate ruleset step with its own go.
