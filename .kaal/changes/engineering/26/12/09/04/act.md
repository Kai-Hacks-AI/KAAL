# ACT - Engineering CHG31: the planned check lives in one place, and a KAAL releases workflow reports every package's releases

This retrospective covers [CHG31](../../../../../../../engineering/.kaal/02-changes/CHG31/plan.md): PLAN [#4563](https://github.com/Kai-Hacks-AI/KAAL/pull/4563) with amendments [#4569](https://github.com/Kai-Hacks-AI/KAAL/pull/4569) and [#4586](https://github.com/Kai-Hacks-AI/KAAL/pull/4586), and DO [#4581](https://github.com/Kai-Hacks-AI/KAAL/pull/4581). The planned check of `kaal-hosts.yml` now lives in `engineering/.kaal/wiring/workflows/planned-check.sh`; the two hosts rows call it. A new source, `kaal-releases.yml` (`KAAL releases`), has the rows `identify releases change`, `prepare releases`, `verify releases`, `planned releases changes` and `planned releases releases`, the last one reporting every package's `test:releases` with one outcome. A row whose condition is false is skipped quietly, and there is no `route` row.

## Liked

- Moving the logic without changing a row name or an output let the two existing Cases follow in three narrow ways, with every other assertion untouched.
- The CPO's review found a real gap in the aggregate (a script failure could be hidden by `|| true`). It became a Case (TC605, with stub packages that crash, lie or write junk) before the code was fixed, and the row now keeps the status of every call.

## Learned

- A Case added in the DO needs the PLAN amendment first (#4586), even for a review finding; the DO fix could be written in parallel and waited for the amendment.
- The one-line `<testcase>` form that TC603 uses is not what `node --test` writes, so the parser accepts both, and real multi-line reports are read as before.
- A cross-package row needs each package's own install and build before its Cases run, and a failed installation is the runner's verdict, not the package's.

## Lacked

- `prepare releases` reaches PACKAGES through `packages-tool.sh` (CHG29), which is not on main yet, so CHG29 must promote before this Change.
- RELEASES CHG2 (the `test:releases` script of `kaal-releases`) was not on the branch this Change was cut from, so `verify releases` of a pull request on it shows what the package declares then.
- No live run: the workflows are sources. Eight legacy Cases in `engineering/.kaal` fail on the collector with or without this Change.

## Longed For

GUIDES, SHARES and the KAAL packages workflow calling the same `planned-check.sh` in their own Changes, so that the check exists once for every package.

## Closed

The Change is closed on its collector. Nothing is claimed about `main` before the promotion. No `.github` file, ruleset, required check or `dedicated-verification.json` was changed. Installing the two workflows is two WIREs, each the Owner's own go on its exact pull request: replace `kaal-hosts.yml`, and add `kaal-releases.yml`.
