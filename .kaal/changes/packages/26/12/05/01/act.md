# ACT - PACKAGES carries a complete Skill through a declared build

This retrospective covers [PACKAGES C7](../../../../../../../packages/kaal-packages/02-changes/C7/plan.md): the PLAN [#3925](https://github.com/Kai-Hacks-AI/KAAL/pull/3925), the version identity amendment [#3932](https://github.com/Kai-Hacks-AI/KAAL/pull/3932), the dependency SYNC [#3931](https://github.com/Kai-Hacks-AI/KAAL/pull/3931) and the DO [#3937](https://github.com/Kai-Hacks-AI/KAAL/pull/3937). It answers PLANS block B5 and the LASER convention.

## Liked

The Skill is now the unit of portability in the build. A declared `kaalBuild.skill` carries the whole folder into `skills/<name>/`, compiles TypeScript anywhere in it and keeps no list of names. The Case that matters most is TC11: a Skill extracted from the tarball and placed on its own still runs. An arbitrary non-LASER folder in the fixture shows there is no whitelist.

## Learned

- The decision that `dist` is the tarball root came from the CPO review, after the PLAN had left the path open. Settle where a thing lands before writing its Case.
- Reviewers read a name check as a blacklist. The refusal for `20-learning/rehearsal/` went because the tarball should hold what `files` declares and the GUIDES convention keeps results out of the Skill. The same reading applies to the source verification check for `test/` and `15-test/`, which is left for a separate small Change.
- A PR into a collector goes "behind" as soon as a sibling merges. The update-branch call fixes it without a force-push.
- Package version identity belongs to PACKAGES and is recorded as ownership only. A package content digest and an evaluated Skill digest are complementary, not interchangeable.

## Lacked

No consumer has declared a Skill build yet, so the carry-over is proven by the fixture only. Version identity, digest and its metadata remain CTO decisions. Ship and Confirm do not exist yet.

## Longed For

Promote C7, then let BOOTS place the installed `skills/<name>/` and GUIDES evaluate it. Then plan package version identity and continue with Ship.

## Closed

The Change is closed on its collector. Nothing is claimed about `main` before the promotion. No npmjs publication, ruleset or WIRE was done.
