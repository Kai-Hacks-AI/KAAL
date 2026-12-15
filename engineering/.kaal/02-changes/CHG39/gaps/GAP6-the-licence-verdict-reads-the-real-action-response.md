---
id: GAP6
guid: 04f91e41-afca-4416-bd9d-0897d9f143f9
---

# GAP6 - the licence verdict does not read the real response of the dependency review action

**Current (main):** the summary step of `github-dependency-review.yml` parses `invalid-license-changes` as an array. The action returns an object `{"unlicensed":[],"unresolved":[],"forbidden":[]}`, so the Licenses row reports "the action reported no result" and the job fails on every run where the review applies (observed on the first real run, WIRE-A #5186).

**Target:** the Licenses verdict is read from the object the action really returns: PASS when `unlicensed`, `unresolved` and `forbidden` are all empty, FAIL with the number of changes when any holds one, and a response that is missing or not of that shape stays "no result" and fails the job. The verdicts of Vulnerabilities, Packages and dependency changes are unchanged.

A declaration only: no status and no Test Case pointer.
