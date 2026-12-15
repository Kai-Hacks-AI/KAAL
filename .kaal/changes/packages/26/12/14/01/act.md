# ACT - PACKAGES makes its manifest publishable (CHG33)

This retrospective covers the PLAN [#5093](https://github.com/Kai-Hacks-AI/KAAL/pull/5093) and the DO [#5100](https://github.com/Kai-Hacks-AI/KAAL/pull/5100), on the collector `kaal/engineering/kaal-packages-chg33`.

## Liked

The Change did one thing. It removed `private`, added `publishConfig.access`, `repository`, `homepage` and `bugs`, and changed nothing else in the manifest: name, version `0.0.1-rc.0`, `files`, `bin`, `exports`, `dependencies`, `bundleDependencies` and `kaalBuild` stay as they were. GUIDES' CHG24 was the model, so the two packages publish with the same metadata. The CPO approved the PLAN and the DO with the reading that it is publishability of the manifest only: trial Pick evidence is readiness evidence, not release authorization.

## Learned

- A Case run in a git worktree needs a real `node_modules`, not a symlink. Pick refuses links by design (a bundled dependency must be reached through regular directories), so a symlinked `node_modules` fails about a hundred Cases for a reason that has nothing to do with the change.
- The whole suite ran 129 Cases: 128 passed, 0 failed, 0 skipped, and 1 is reported as UNKNOWN, not passed. That one is TC78, the CHG26 block Case for Engineering CHG48. It reads a supplied Observer report; a run without one says "UNKNOWN: no Observer report supplied". It is a to-do result by design.
- The Owner's later decision (2026-12-14: no bundle, consume published dependencies) was approved on this DO as "manifest DO only"; the dependency change is its own Change (CHG36).

## Lacked

- The readiness record (CHG32) is not on main yet, so its `private flag` row is written by CHG32's DO with the manifest as it is then.
- The digests Pick reports changed with `package.json`. No earlier evidence pinned them; the release Pick and Pack is its own decision.

## Longed For

The remaining steps to rc.0 in their own decisions: the consumer AGENTS.md (CHG34), the record (CHG32), published dependencies (CHG36), the release tag precondition (CHG35), the evaluation and the demonstration.

## Closed

The Change is closed on its collector. Nothing is claimed about `main`. No Pick or Pack for release, tag, publication, WIRE, ruleset or permission change was done or authorized.
