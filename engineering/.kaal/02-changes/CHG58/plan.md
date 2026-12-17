---
id: CHG58
guid: 3d9d9580-8955-4b15-ae35-8f7ca0df171c
---

# PLAN - a hint on touch: outdated dependencies and old action pins

## Why

Kai: npm is verbose, so a hint on every touch of a package can surface outdated dependencies, and the same for action pins when `engineering/13-source/github` is touched. A hint, never a FAIL, and never green when it cannot answer. It complements Dependabot for npm (scheduled pull requests, CHG57) and is the only reminder for Actions, which stay out of Dependabot for now (Kai): the source stays the truth and a pin moves only through an ordinary Change. Kai's game plan: prototype in Engineering first.

## From

Nothing tells the author of a pull request that a package they touch has outdated dependencies, or that an action pin in a workflow source is old.

## To

A script `engineering/13-source/github/scripts/outdated-hint.sh <root> <changed-paths-file>`, run by a workflow row on a pull request:

1. **npm.** For each touched `packages/<name>` that has a `package.json` (and only those), ask the registry for the latest version of every declared dependency (`dependencies` and `devDependencies`, except our own `@kaihacksai/kaal-*`): `npm view <dependency> version --json`. Compare it, as versions, with the installed version from `package-lock.json` (or an exact pin when there is no lockfile entry). Only a newer latest release prints `hint: <name>: <dependency> <installed> -> <latest>`; an installed version equal to or newer than the latest release is not outdated. `hint: <name>: up to date (<n> dependencies checked)` is printed only when every declared dependency was answered. Evidence is meaningful or it is UNKNOWN: a nonzero exit, an empty result, a result that is not a plain version string (a structured error such as `{"error":...}`, an array, an object, a word such as `latest`), even with exit 0, and an installed version that cannot be established, each print `hint: <name>: <dependency> UNKNOWN (<why>)`, and the package is then never reported up to date. (A bare `npm outdated --json` is not used: an empty list cannot tell "nothing outdated" from "the registry did not answer".)
2. **Actions.** For each touched workflow or action source under `engineering/13-source/github/`, check every `uses: <owner>/<repo>@<sha> # <version>` in two steps. First prove the comment belongs to the pin: the commit that the tag `<version>` resolves to (`gh api repos/<owner>/<repo>/commits/<version>`) must be the pinned SHA, otherwise `UNKNOWN (the version comment does not match the pinned commit)` and nothing is compared; a version comment is a claim, not evidence. Then compare as versions with the latest release (`gh api repos/<owner>/<repo>/releases/latest`): only a newer release prints a hint; the same release, or a pinned version newer than the latest release, prints nothing; a major-only comment is outdated only when a newer major exists. A tag, a latest release or a version comment that cannot be read is `UNKNOWN (<why>)`. Local `./` actions are skipped.
3. A delivery that touches neither prints `hint: nothing to check (no package and no workflow source touched)`. Every line goes to the job summary. The exit status is 0 in every outcome except a usage error (1): a hint never fails the row, and UNKNOWN is visible in the line, not hidden in the exit.

## Because

Outdated is information, so it is a hint: a failing check would block unrelated work for a date. Newer means newer, not merely different. A hint that cannot answer says so and never reads as green, and a claim (a version comment, an empty list) is not evidence until it is checked against the pin or against one answer per dependency. Engineering composes: the row decides when to run; the freshness fact is a package fact, so PACKAGES may supply the npm part later (SHARES supplies the result shape), after the prototype has shown what is useful.

## Test Cases

[TC664](gaps/GAP1-a-touched-package-names-its-outdated-dependencies.case.test.ts) verifies [GAP1](gaps/GAP1-a-touched-package-names-its-outdated-dependencies.md); [TC665](gaps/GAP2-an-unanswered-check-is-unknown-never-green.case.test.ts) verifies [GAP2](gaps/GAP2-an-unanswered-check-is-unknown-never-green.md); [TC666](gaps/GAP3-an-action-pin-in-a-touched-workflow-source-is-compared.case.test.ts) verifies [GAP3](gaps/GAP3-an-action-pin-in-a-touched-workflow-source-is-compared.md); [TC667](gaps/GAP4-only-what-is-touched-is-checked-and-nothing-fails.case.test.ts) verifies [GAP4](gaps/GAP4-only-what-is-touched-is-checked-and-nothing-fails.md); [TC672](gaps/GAP5-versions-are-ordered-as-semantic-versions.case.test.ts) verifies [GAP5](gaps/GAP5-versions-are-ordered-as-semantic-versions.md) and [TC673](gaps/GAP6-an-operational-failure-is-unknown-and-never-blocks.case.test.ts) verifies [GAP6](gaps/GAP6-an-operational-failure-is-unknown-and-never-blocks.md) (both added by Amendment 2). They run the real script with a stub `npm` (only `npm view <dependency> version --json`) and a stub `gh` earlier on `PATH`, so the environment is faked and the behaviour is not. They cover: a newer release hints and a current or newer pinned version does not (versions compared as versions, `4.9.0` before `4.10.0`); "up to date" only with every dependency answered; failed, structured-error, wrong-shape and non-version answers are UNKNOWN even with exit 0; a version comment that does not match the pinned commit is UNKNOWN and not compared; nothing touched asks nothing; the exit is 0 always. RED today (no script; 17 tests); validated GREEN (17/17) against a throwaway script, which was removed.

## Order

The collector `kaal/engineering/outdated-hint` is cut from main. The DO adds the script only. Wiring is separate: one row per workflow, each its own WIRE with Kai's go (the capability workflow shape of the workflow standard, item 9, has no `kaal-packages` workflow yet; the first row can live in an existing one or in that planned workflow). The hint is advisory only and the WIRE stays separate.

## Needs (stated, not solved here)

- The row that calls the script, and the network access of the runner for `npm outdated` and `gh`; `gh` needs the job's token with read access to public releases.
- `npm audit` was mentioned and is not in this PLAN: a vulnerability is a different fact from "outdated", with its own handling (Dependabot security updates). It can be a second hint later.
- Whether PACKAGES takes over the npm part.

## Out of scope

Any WIRE, workflow row, ruleset or variable; Dependabot; failing on outdated; a scheduled sweep.

## Amendment 1 - refinements requested by the CPO on the PLAN (PR 5044)

(1) A version comment is not proof of the pinned SHA's version: the tag must resolve to the pinned commit or the line is UNKNOWN. (2) Meaningful, complete registry evidence before "up to date": `npm outdated --json` is replaced by one `npm view` answer per declared dependency, with structured errors and invalid shapes UNKNOWN. (3) Newer means newer: versions are compared as versions, and a newer pinned version is not reported outdated. Advisory-only behaviour and the separate WIRE are unchanged. The Cases above are the refined ones (the PLAN is not merged yet, so this amends it in place).

## Amendment 2 - two refinements requested by the CPO on the DO (PR 5051)

(1) Version ordering follows semantic versioning, including prerelease identifiers: dot-separated identifiers are compared one by one, numeric ones as numbers (`rc.2` is older than `rc.10`), a numeric identifier is older than an alphanumeric one, a release is newer than its own prereleases, and a longer identifier list is newer when all earlier identifiers are equal. A text comparison is wrong here. (2) An operational failure never blocks a delivery: when the reader cannot run at all (for example `node` is missing) the script still prints `hint: UNKNOWN (the reader could not run)` and exits 0; a failure inside the reader is caught and reported the same way. Non-zero stays reserved for incorrect invocation (a usage error). The future WIRE must keep the row advisory-only: its step must not fail the job on the script's output, and the row is not made a required check. Two Cases are added, TC672 and TC673, RED against the DO as it stands.
