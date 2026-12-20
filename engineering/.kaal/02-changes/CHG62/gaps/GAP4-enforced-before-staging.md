---
id: GAP4
guid: f5cdb6c7-f823-4114-a9e0-8d12c9f670d8
---

# GAP4 - the preconditions are enforced before anything can stage, not remembered

**Current (main):** the guard and the preflight run before Pick, but no precondition about the tag exists.

**Target:** the tag, relation and protection checks are steps of `prepare publishing`, after the guard and before the preflight and Pick; `stage publishing` needs `prepare publishing`; a failing check leaves the registry untouched (no `npm` call) and the summary states which condition failed in words. Confirm mode runs the relation check of GAP2 against the staging receipt. No check can be skipped by an input of the dispatch.

A declaration only: no status and no Test Case pointer.
