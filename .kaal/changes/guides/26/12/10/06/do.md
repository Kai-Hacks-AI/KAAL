# DO - GUIDES: `kaal-guides verify self`

The DO is on the CHG8 PLAN (#4736) and its amendment 1 (#4743). Only GUIDES' command and its Skill change.

## What changed

- **Command.** `kaal-guides verify self` runs the self-check Test Cases the Skill ships (`cases/self.test.ts`, id family SELF1: help, valid Skill PASS, invalid Skill FAIL, missing location ERROR, conforming result), on the deployed Skill alone, with Node's test runner. The command carries the list of expected Test Case titles. PASS only when all of them ran ok. A failed one is FAIL. A missing file, a missing title, a skip, a cancel or none at all is UNKNOWN (exit 2). The counts are in `detail`. The `self` branch comes before the single-argument `verify <dir>` form, so `self` is no longer read as a location.
- **Declaration.** `scripts/shares.d.ts` declares the `evidence` input of `createResult` (the runtime already supports it). It goes away with the local declarations when the published SHARES types are consumed.
- **Permanent Test Case.** TC60 (guid b4a8e2d1-6c3f-4f57-9a0e-7d15c8b2e946) verifies REQ14 on the built Skill. REQ14 links it.
- **Gap Test Case.** TC59 (GAP1) is GREEN, including the two placed-copy tests that give UNKNOWN; it is removed with the ACT.

## Verified

Locally on a clean `dist`: TC59 3 of 3, the built command answers `PASS` with 4 of 4 expected Test Cases.
