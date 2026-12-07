---
id: GAP2
guid: f8b87d2a-653b-43ac-a882-da0825910227
---

# GAP2 - workflows are not organised by governed domain

**Current (main):** one workflow job judges all packages, and the hotfix and OS checks sit in their own workflows; nothing names a job for the control objective it checks.

**Target:** independent workflows per governed domain (`KAAL tests` verifies the Test Case standard with its own command, `KAAL controls` checks the objective of preventing integration of undeclared debt), each selecting its own targets; no generic `check packages`, no `workflow_call` or cross-family `needs` chain, no aggregator.

A declaration only: no status and no Case pointer.
