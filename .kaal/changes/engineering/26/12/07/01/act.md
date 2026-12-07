# ACT - Engineering CHG12: an independent KAAL hosts workflow verifies the OS interface

This retrospective covers [CHG12](../../../../../../../engineering/.kaal/02-changes/CHG12/plan.md): the PLAN [#4226](https://github.com/Kai-Hacks-AI/KAAL/pull/4226) and the DO [#4228](https://github.com/Kai-Hacks-AI/KAAL/pull/4228). It adds the workflow source `KAAL hosts` with the job `verify OS (Linux|Windows|macOS)` and removes the never-installed `kaal-tests-hosts.yml`.

## Liked

The domain table of CHG11 turned a vague wish (three-OS evidence) into a small, independent Change with one gap and one Case, so BOOTS publication did not wait for the wider workflow redesign. The Case read the workflow source and went GREEN with the one file.

## Learned

- A Case that reads workflow text also reads its comments: the first draft mentioned the forbidden trigger words in a comment and failed TC29. The comment was reworded rather than the Case changed.
- Naming follows what is verified (HOSTS' OS interface), not the machinery that runs it: the same `kaal-tests verify` command is the instrument, the workflow and job names belong to HOSTS' domain.

## Lacked

- The workflow has not run anywhere: the installing `.github` WIRE needs the Owner's separate authorization. HOSTS promotion needs actual successful Test Case verification on all three operating systems against the intended source revision.
- No evidence yet that `kaal-tests verify` and the package's locked dependencies install and run on Windows and macOS runners.

## Longed For

Promote the collector, then cut the installing WIRE (one file, byte for byte) with Kai's go, open a pull request that touches `packages/kaal-hosts`, and keep the three Observer reports as the promotion evidence.

## Closed

The Change is closed on its collector. Nothing is claimed about `main` before the promotion. No `.github` file, ruleset or required check was changed.
