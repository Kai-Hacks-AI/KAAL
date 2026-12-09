# ACT - Engineering CHG25: KAAL hosts shows what each Case is about, and nothing runs before the artifact is prepared

This retrospective covers [CHG25](../../../../../../../engineering/.kaal/02-changes/CHG25/plan.md): PLAN [#4397](https://github.com/Kai-Hacks-AI/KAAL/pull/4397) and DO [#4401](https://github.com/Kai-Hacks-AI/KAAL/pull/4401). The source `engineering/.kaal/wiring/workflows/kaal-hosts.yml` has the rows `identify hosts change`, `prepare hosts`, `verify hosts`, `verify OS (Linux|Windows|macOS)` and `verify GitHub (fake)`, with no trigger path filter.

## Liked

- TC44 went RED to GREEN against the layout, and the common shape (identify, prepare, verify; `prepare` the fail-fast gate every verify row waits for) now matches the guides, shares and engineering workflows.
- The CPO's review made the source test strict: the TAP summary must be present, at least one test must have run, and every test must pass. Missing summary, zero tests, and any failed, cancelled, skipped or TODO test fail the job. The shell block was run against six synthetic summaries: only the complete one passes.
- The installed rows recompute the tarball digest and compare it with the one `prepare hosts` published, so a different artifact cannot pass.

## Learned

- A first draft rejected only skipped tests. An empty run printed no failure at all, which is exactly the vacuous green the PLAN forbids. Evidence has to be required positively, not its absence rejected.
- A skipped job counts as passed for a required check, so `prepare hosts` must be required whenever any row is. This is an Owner ruleset decision, noted in the workflow header.

## Lacked

- No live run: the file is a source only. The real artifact upload and download, the three operating systems and the `--abstraction` selection of the installed self test have not executed on GitHub. HOSTS CHG16 (#4400) is merged, so the live evidence can be taken once the workflow is installed.
- The GAP1 Case passes but does not yet assert the strict-evidence rule; strengthening it is a Case change that needs a narrow PLAN amendment first, not raised.
- The row names must still be agreed with HOSTS so that TC23 binds `verify OS (Linux|Windows|macOS)` to this layout before HOSTS promotion #4010.

## Longed For

A supplier-provided selection of the tests to run on source, so the workflow need not read the TAP summary itself.

## Closed

The Change is closed on its collector. Nothing is claimed about `main` before the promotion. No `.github` file, ruleset or required check was changed. The installing WIRE follows, with the Owner's go.
