# PLAN - kaal-shares CHG9: no retired verb in a shipped file (content of rc.1)

## Why

The independent evaluation of rc.0 (RH3, run 261208-01) found one thing in the shipped Skill: `references/external-eval.json` still says a command's result "passes `kaal-shares check`", the verb REQ19 retired (F1, non-blocking). The Owner put it in the rc.1 scope on 8 Dec, and rc.0 shipped as evaluated, so the wording is in the published artifact. TC315 scans only `libs/` and `scripts/`, so no Case could have found it; an evaluator did. This Change fixes the wording and adds the Case that finds the next leftover, so the next verb change is caught by a Case.

## What

- **REQ21** (solution tree, `11-requirements/REQ21.md`): no file SHARES ships names a retired verb. The Case reads every shipped text file of the built package, root documents included, and fails on `kaal-shares check`. The inspection must be complete (CPO review): directories are skipped deliberately, a file that cannot be read fails the Case instead of being skipped, and the Case fails unless it shows that the Skill's own files and the manifest were inspected. The retired verbs are listed in the Case, named by the requirement that retires them (REQ19 retired `check`).
- **The fix**: `13-source/skills/kaal-shares/references/external-eval.json` names `kaal-shares verify result` where it says `kaal-shares check`. Nothing else in the Skill changes in this Change.
- **Cases.** Target Case `REQ21-no_retired_verbs.test.ts` (TC322) beside its requirement, RED today. Change Case TC441 verifies GAP24 (the definition names `verify result`), in this Change; it dies with CHG9.

## Current and target

| Gap | Current (main, rc.0) | Target | Case |
|---|---|---|---|
| [GAP24](gaps/GAP24-retired-verb-in-shipped-skill.md) | The external eval definition sends a reader to the retired `check`. | No shipped file names a retired verb; the definition names `verify result`. | TC441 (change) |

TC322 and TC441 are RED today (checked on a Pick build of main).

## Does not break current plans

- The rc.0 artifact, its evidence (RH3, the authorization, the release record) and the open rc.0 close-out are untouched: this PLAN edits source only and publishes nothing.
- It changes a shipped file, so the Skill digest changes. The DO must re-record RH1 (TC310 binds to the digest), the same way as for CHG8. The external definition's own use in RH2 and RH3 stays as recorded for those runs.
- Whether rc.1 carries CHG8 and CHG9 together, and the release steps (version, tag, independent evaluation of the exact rc.1 artifact, delivery through the npmjs staging workflow with no manual fallback, Confirm), belong to a separate release PLAN, as CHG5 was for rc.0. Nothing here authorizes a version bump, a tag, a staging run or a publication.

## Risks

- The retired-verb match is on `kaal-shares <verb>` with a word boundary. A prose use of the word "check" is not matched; a shipped example that spells the retired command is. A future retired verb is added to the Case's list by the requirement that retires it.
- Once the artifact changes, the RH3 evaluation no longer covers the rc.1 artifact; the release PLAN must say what is re-evaluated.

## Out of scope

The release (version, tag, evaluation, staging, Confirm), agent evals for `verify command` and for the ten targets without an agent task (F3), and any WIRE.
