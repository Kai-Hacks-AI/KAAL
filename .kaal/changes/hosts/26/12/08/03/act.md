# ACT - HOSTS CHG16: HOSTS verifies itself from what it ships

This retrospective covers [CHG16](../../../../../../../packages/kaal-hosts/02-changes/CHG16/plan.md): PLAN [#4386](https://github.com/Kai-Hacks-AI/KAAL/pull/4386), PLAN amendments 2 to 5 [#4398](https://github.com/Kai-Hacks-AI/KAAL/pull/4398) and DO [#4400](https://github.com/Kai-Hacks-AI/KAAL/pull/4400). The package ships its OS and GitHub Cases compiled to JavaScript, and `kaal-hosts verify self [--abstraction os|github]` (or `verifySelf`) runs them. Exit 0 is PASS, 1 FAIL, 2 UNKNOWN, 3 a wrong invocation. Skipped Cases, no summary, no Case selected and an unsuccessful runner are UNKNOWN. The boundary is this machine's OS and the GitHub logic against a local fake, not a real GitHub or the repository.

## Liked

A real Pick and Pack on Node 24 produced a tarball whose installed `verify self` is PASS with 61 tests, `--abstraction os` PASS with 26 and `--abstraction github` PASS with 26. TC54, TC53 and TC57 are GREEN, and `verify OS` is green on Linux, Windows and macOS on the merge head.

## Learned

- Pick compiles one declared project with `--noEmitOnError`, so the Cases are built with `noCheck` and a separate `tsconfig.check.json` keeps the strict library type check. A second build step does not work with Pick.
- The Case-bearing `bin` contradicted TC44 and TC45, which needed narrow amendments (2 and 3) first. Selecting by abstraction (Engineering's separate GitHub row, Kai) became amendment 5.
- The CPO found that the runner's exit status was captured but never checked. An unsuccessful or interrupted runner is now UNKNOWN, with a TC57 regression Case that was RED first.
- TC2, TC3 and TC6 touch neither abstraction, carry no label and run only without `--abstraction`.

## Lacked

- No CI run of the installed artifact yet: the rows `verify OS installed` and `verify GitHub (fake)` come with Engineering CHG25.
- The installed self test says nothing about a real GitHub or the repository.

## Longed For

The same self test through the published npm tarball, once HOSTS is published.

## Closed

The Change is closed on its collector. Nothing is claimed about `main` before the promotion.
