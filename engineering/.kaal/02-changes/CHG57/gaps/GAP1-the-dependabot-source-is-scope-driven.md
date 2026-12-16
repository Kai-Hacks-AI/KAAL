---
id: GAP1
guid: be519376-2436-4284-b966-039f7aa94924
---

# GAP1 - the Dependabot source is driven by scope, not by a list

**Current (main):** no source for the dependency updates exists; `.github/dependabot.yml` is an old file that targets collectors that no longer exist.

**Target:** `engineering/13-source/github/config/dependabot.yml` exists and declares exactly one `npm` update, over `directories: ["/packages/*"]`, so a new package folder with a manifest is picked up without editing the file. It has no entry for a single package, none for the repository root or `legacy/`, no `target-branch` (updates go to main) and no `github-actions` entry (held for the Owner's decision).

A declaration only: no status and no Test Case pointer.
