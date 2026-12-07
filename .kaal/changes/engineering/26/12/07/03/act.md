# ACT - Engineering CHG15: the KAAL guides workflow gives kaal-guides what its Cases need

This retrospective covers [CHG15](../../../../../../../engineering/.kaal/02-changes/CHG15/plan.md): the PLAN [#4293](https://github.com/Kai-Hacks-AI/KAAL/pull/4293) and the DO [#4294](https://github.com/Kai-Hacks-AI/KAAL/pull/4294). The workflow source `KAAL guides` with the job `verify kaal-guides` installs the locked dependencies, installs the pinned upstream validator (`skills-ref` 0.1.1 and its dependencies, by hash), compiles kaal-shares, observes it and hands the report to the run, then verifies kaal-guides.

## Liked

The red `KAAL tests - verify packages` on the GUIDES CHG3 promotion was diagnosed from the log in minutes: one package, two UNKNOWN Cases, each naming the prerequisite it lacked. Supplying those prerequisites turned 6 Cases UNKNOWN or RED into 6 GREEN without touching a Case. The Owner's two-job model (`verify <package>`, `verify skill <location>`) corrected the first name in review, before any code existed.

## Learned

- The SHARES supplier Cases read `dist/`, so without compiling kaal-shares BLK1 reads them RED, not UNKNOWN. The compile step is part of the evidence, as in the HOSTS fix (CHG14); the PLAN named only the observation.
- Python dependencies of the validator drift (`click`, `python-dateutil`, `tzdata`); `pip --require-hashes` forces every one to be pinned, and a mismatch fails the job with the Cases UNKNOWN.
- A generic gate cannot carry a package's prerequisites: that is why a dedicated workflow was needed, and why the generic job still reads kaal-guides as red.

## Lacked

- No live run yet: the installing `.github` WIRE needs the Owner's separate authorization, and the hashes have been proven on Linux locally only.
- The generic `KAAL tests - verify packages` job still reads kaal-guides' UNKNOWN as red until it is resolved (CHG11 or a dedicated-workflow exclusion). That decision is open and no UNKNOWN is waived.
- `kaal-packages verify <package>` is not on main, so the package job runs the own Cases only; `verify skill <location>` is a separate job and Change.

## Longed For

Promote the collector, install the workflow with Kai's go, open pull requests that touch kaal-guides, keep the Observer report and head SHA as evidence, then decide how the generic gate treats packages with a dedicated workflow.

## Closed

The Change is closed on its collector. Nothing is claimed about `main` before the promotion. No `.github` file, ruleset or required check was changed.
