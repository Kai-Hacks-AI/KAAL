---
id: B1
guid: 448bbf6e-0260-40c7-8263-c6aa926bfda1
from: Judge
---

# B1 - judge the eval observation

**Need:** Something that reads the eval observation and decides whether a PR check passes.

**Why:** TESTS only observes; a pass or a fail is a judgement.

**The need, stated precisely:** Given the eval observation (`kaal-tests/eval@1`, arms A and B) and the arm P observation, a decision for the PR check, with a missing or UNKNOWN row never taken as a pass. Which rows must be GREEN is the judge's rule, not TESTS'.

A block only declares the need. It carries no status and no evidence: its Case (`B1-judge-the-eval-observation.test.ts`, `verifies` this guid) provides the evidence, and whether the need is open is derived from that Case's outcome. kaal-tests names no solution and no owner.
