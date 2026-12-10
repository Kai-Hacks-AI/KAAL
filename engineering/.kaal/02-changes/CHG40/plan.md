---
id: CHG40
guid: 9923f3f3-db5e-4f7d-b094-e119eab2757d
---

# PLAN - `node_modules` is ignored as a name, so a symlink is ignored too

## Why

The repository ignores `node_modules/`, with a trailing slash. Git reads that pattern as a directory only: a symlink named `node_modules` (what a tool leaves when it links a package's dependencies, here in nested packages) is not ignored, and `git add -A` stages it. It happened twice in one review round (CHANGES #4749 and #4750, GUIDES #4751), each corrected on its own PR. The cause is the pattern, not the PRs.

## From

`.gitignore` has `node_modules/`. A `node_modules` symlink anywhere in the tree is untracked and stageable.

## To

1. `.gitignore` has `node_modules` without the trailing slash, as the Owner decided, so one pattern covers directories and symlinks at every depth. The other lines are unchanged.
2. A Test Case ([TC623](gaps/GAP1-node-modules-is-ignored-as-a-name.case.test.ts)) shows it with real Git: in a temporary repository carrying the repository's own `.gitignore`, a `node_modules` directory and a `node_modules` symlink, at the top and in a nested package, are ignored and stay out of `git add -A`.
3. No sweep: no existing file is moved or removed (main tracks no `node_modules` path today), the nested `legacy/` ignore file is untouched, and no WIRE, ruleset or required-check change is part of it.

## Because

One pattern without the slash removes the cause for every package and every branch, instead of correcting each PR that carries the symlink. A static gate that refuses a tracked `node_modules` path would be a separate Change and needs separate Owner approval.

## Test Cases

[TC623](gaps/GAP1-node-modules-is-ignored-as-a-name.case.test.ts) verifies [GAP1](gaps/GAP1-node-modules-is-ignored-as-a-name.md). RED today: the symlink is not ignored (the trailing slash matches directories only).

## Out of scope

A gate for tracked `node_modules` paths; cleaning other generated paths (`dist/`, `dist-test/` keep their form).
