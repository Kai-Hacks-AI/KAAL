# PLAN - KAAL PACKAGES Pick

## Why

Give KAAL one package standard and use it to qualify a source candidate before Pack. Start from the [KAAL TESTS trial](https://github.com/Kai-Hacks-AI/KAAL/pull/3788).

## What

Pick takes a package directory at an identified source revision. It records the name, version and public or private status, then reports whether the candidate meets the standard and names any gaps. Use the same expectations for every KAAL package, with conditions for the features it declares. Start with the manifest, README, license, declared tarball contents, and skill layout where a skill is present.

## Where

Keep the standard in `skill/kaal-packages/references/package-standard.md`. `SKILL.md` guides Pick. The source package owns its metadata and contents. The existing Pack plan follows Pick, and Release Management owns Ship authorization.

## Test Case

Use the same Pick procedure on public-target `kaal-tests` and private `kaal-engineering`. Show the identity and findings for each. In a disposable copy, remove a declared shipped file and confirm Pick identifies it. Verify the standard describes skill scripts and optional references, and records the observed source-side verification outside the tarball.
