---
id: GAP1
guid: 92c4f7a8-1e36-4d0b-b5a9-6f13e8d27c40
---

# GAP1 - the hosts workflow runs every Case the same way, so GitHub Cases are UNKNOWN

**Current (main):** each operating system runs the whole package test with no GitHub target chosen.

**Target:** the operating-system Cases run on each operating system, the GitHub Cases run once with the fake target, the package's own test runs on Linux, and a row that runs no Case or skips one fails.

A declaration only: no status and no Case pointer.
