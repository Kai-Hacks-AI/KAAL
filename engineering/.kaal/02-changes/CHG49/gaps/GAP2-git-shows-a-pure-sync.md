---
id: GAP2
guid: eb141f47-c7fd-4b46-9b6f-1c6c98fb6a6e
---

# GAP2 - Git shows a pure SYNC

**Current (main):** nothing in Engineering establishes from Git that a head is main's tip merged into the base and nothing else.

**Target:** `sync-fact.sh <base> <head> <main>` prints `sync` (exit 0) only for a two-parent head whose first parent is the base tip, whose second parent is main's tip or an ancestor of it, and whose tree is exactly the conflict-free merge of the two; `not-sync (<why>)` (exit 1) for anything else; `UNKNOWN (<why>)` (exit 2) when a revision cannot be read or when a Git command fails for any reason other than answering no.

A declaration only: no status and no Test Case pointer.
