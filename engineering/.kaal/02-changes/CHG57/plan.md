---
id: CHG57
guid: 6a0e7c31-5b84-4f2d-9d15-3e8f1c7b2a40
---

# PLAN - dependency updates by scope: one source, picked up by folder

## Why

Kai: Dependabot is useless unless it covers our dependencies, and it must not need a yml edit for every new package ("scope-driven by wildcard"). The old `.github/dependabot.yml` (collectors `kaal/ci` and `kaal/dependencies`, which no longer exist) covers nothing today, and its replacement #4408 listed six packages by name and missed three that now have lockfiles (hosts, changes, plans). The packages pin their direct dependencies exactly, so Kai agreed to `increase`. Kai: the Change comes first, then the WIRE.

## From

No source exists. `.github/dependabot.yml` is a legacy file pointing at dead branches.

## To

A source `engineering/13-source/github/config/dependabot.yml` with exactly one update: ecosystem `npm` over `directories: ["/packages/*"]`, `versioning-strategy: increase`, weekly, grouped, ignoring `@kaihacksai/kaal-*`, no `target-branch` (updates go to main). A new package folder with a manifest is covered by its existence. Not covered, on purpose: the repository root (its workspaces are all `legacy/`), `legacy/`, test fixtures and rehearsal folders, and `engineering/` (it has no npm manifest; its one pinned Python file, `engineering/.kaal/ci/agentskills-requirements.txt`, is "never floated" by CHG15 and stays its owner's).

## Because

The scope is a folder, not a list, so the file does not change when a package is added. `increase` is the only strategy that finds anything when direct dependencies are pinned exactly. Our own packages are vendored tarballs or not on npmjs yet, so Dependabot must never propose their versions.

## Test Cases

[TC662](gaps/GAP1-the-dependabot-source-is-scope-driven.case.test.ts) verifies [GAP1](gaps/GAP1-the-dependabot-source-is-scope-driven.md): the source exists, declares exactly one npm update over `/packages/*`, and names no single package, root, legacy, collector or Actions entry. [TC663](gaps/GAP2-the-dependabot-source-states-its-settings.case.test.ts) verifies [GAP2](gaps/GAP2-the-dependabot-source-states-its-settings.md): `increase`, weekly, own packages ignored, grouped. RED today (no source). Both read the file by its lines.

## Order

The collector `kaal/engineering/dependabot` is cut from main. The DO adds the one source. After the promotion, one WIRE (with Kai's go on its exact PR) installs it as `.github/dependabot.yml` and moves the old file to `legacy/dependabot/`, replacing #4408, which is then closed.

## Needs (stated, not solved here)

- **GitHub Actions** are held for Kai's decision (the live `.github/workflows` bumped directly, with the source following afterwards). No Actions entry is in this source.
- **Package routes (CHG54):** once the package confs are wired, a Dependabot pull request into main is refused by `route` unless its branches are admitted. That admission belongs to the CHG54 WIRE step, not here.
- Whether Dependabot reads a `directories` glob as expected can only be shown by a real run after the WIRE; the Cases state the file, not Dependabot's behaviour.

## Out of scope

Any WIRE, route configuration, ruleset or variable; Actions; the pip file; per-folder exception confs (not needed yet).
