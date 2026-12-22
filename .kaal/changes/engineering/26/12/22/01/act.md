# ACT - Engineering CHG76: a staging run is refused unless the declared publisher is the configured one and this run

This retrospective covers [CHG76](../../../../../../../engineering/.kaal/02-changes/CHG76/plan.md), the Engineering stage guard the CPO decided on the PACKAGES CHG38 PLAN review ([#5302](https://github.com/Kai-Hacks-AI/KAAL/pull/5302)). All of it is CPO approved and merged on the collector `kaal/engineering/stage-publisher-identity`, cut from main at `86e61a27`:
- PLAN [#5306](https://github.com/Kai-Hacks-AI/KAAL/pull/5306) (`f4508f44`), with decisions D1 to D4 accepted and three refinements for the DO, recorded as Amendment 1;
- DO [#5307](https://github.com/Kai-Hacks-AI/KAAL/pull/5307) (`a4da1fcc`), corrected for two review findings before approval.

## What changed

- **`engineering/.kaal/config/publishing.json`** states the publisher of record: `github.provider` (`github-actions`), `github.repository`, `github.workflow` (`kaal-publishing.yml`) and `github.ref` (`refs/heads/main`).
- **The workflow source** `engineering/13-source/github/workflows/kaal-publishing.yml` has a new prepare step, `id: publisher` (`# publisher-begin` to `# publisher-end`).
  - **Where it runs:** in stage mode, right after the guard and before the PACKAGES install, the release tag, the preflight and Pick. It has no `continue-on-error`.
  - **What it compares:** the authorization's `trustedPublisher.{provider, repository, workflow, ref}` with `publishing.json` and with this run's context (`GITHUB_ACTIONS`, `GITHUB_REPOSITORY`, and `GITHUB_WORKFLOW_REF` cross-checked against `GITHUB_REF`).
  - **How it compares:** jq compares the JSON values themselves, and nothing passes through a shell command substitution. Each document must be exactly one JSON object, and a configured part must be plain text.
  - **Its verdict:** FAIL (exit 1) before UNKNOWN (exit 2), with every reason named. It calls no PACKAGES tool, so PACKAGES' REQ37 judgement in Ship and Confirm is not duplicated.

## Test results

All runs were on Linux with Node 24.24.0. The DO head `2a52013b` has the same tree as the collector after #5307 (`a4da1fcc`).

- **The Change Cases are GREEN, 22 of 22.** TC781 (GAP1) has 18 tests and TC782 (GAP2) has 4. On the collector's source and configuration before the DO (`f4508f44`) they are 0 of 22.
- **The review findings were shown RED, then GREEN.** Against the DO as first reviewed (`6ad23318`), the five new review tests gave 4 RED, and the new Cases as a whole gave 18 of 22:
  - A configured `"workflow": "kaal-publishing.yml\n"` **passed** with exit 0, because the shell dropped the trailing newline.
  - Concatenated JSON objects were accepted as one document.
  - The fifth new test, a run value with a trailing newline, already passed and is kept as a guard.
- **Regression detection is shown, not assumed.** I applied 12 mutations of the corrected block, one at a time, and each turned at least one Case RED. The table is in the review reply on #5307. They cover:
  - the exit, the shell comparison, the `ref` part, the comparison with the run, and UNKNOWN read as PASS;
  - `continue-on-error`, the step's place, and the configured workflow;
  - the precedence of FAIL over UNKNOWN, the one-object check, the plain-text rule and the control-character rule.
- **The regression is unchanged and reconciled by name** (Amendment 1). The 47 Engineering Case files that read the publishing workflow, its scripts, PACKAGES or `publishing.json` hold 328 tests: 318 pass, 8 fail, 2 are skipped. The per-file output is byte-identical on main `86e61a27`, against the PLAN's throwaway, and on the DO before and after review. The ten that do not pass:

  | File | Tests | Status and cause |
  |---|---|---|
  | CHG1 GAP1 | 1 | Skip, by design: "UNKNOWN: the policy names no authorized Publisher identity yet" |
  | CHG1 GAP2 | 1 | Skip, by design: "UNKNOWN: no rulesets export was passed" |
  | CHG14 GAP1 | 2 | Fail. The old HOSTS workflow shape, restated by CHG74 (ACT #5271). |
  | CHG21 GAP1 | 3 | Fail. The old HOSTS workflow shape, restated by CHG74 (ACT #5271). |
  | CHG17 GAP1 | 1 | Fail. It asks for an old call in the GUIDES workflow. |
  | CHG46 GAP2 | 1 | Fail. It asks to keep old script paths that are gone. |
  | CHG51 GAP1 | 1 | Fail. The kaal-tests bin is a build output that an unbuilt checkout lacks. |

  TC604 (CHG32), whose preflight records the trusted publisher as `AT_STAGE`, stays GREEN (D3).
- **Engineering's standard and defects Cases.** The only new RED is TC725 (`live.case.test.ts`), `FAIL kaal-publishing.yml workflow-drift`.
  - That is the drift between the changed source and the installed workflow, which only the WIRE removes. It was checked on the PLAN's throwaway: with the live file a copy of the source, TC725 is GREEN again.
  - D1 is RED on the collector and on main alike.
  - In CI, this makes the non-required row "observe engineering standard" report a mismatch, as on #5119 and CHG43. Every required check passed.

## Liked

- **The run is the one place where all three facts meet:** the Owner's declaration, Engineering's configuration and the run itself. A mismatch is now caught before anything stages, instead of by npm at stage or by Confirm after publication.
- **No PACKAGES logic is duplicated.** Exact equality with a configured value needs no provider table, and a Case keeps any tool call or table out of the block.
- **The CPO's refinements made precedence observable.** Swapping FAIL and UNKNOWN (M8) is caught only by the precedence tests, which the PLAN had stated but not exercised.

## Learned

- **Never carry a compared value through `$(...)`.** Command substitution drops trailing newlines and cannot carry NUL, so a configured value with a newline compared equal to the clean one. A throwaway that passed 15 of 15 still had this defect. The CPO found it by reading the code, and a test that asks for exactness then proved it.
- **`jq -e` judges the last value of a stream, not the document.** Validating "one object" needs `jq -s` with `length == 1`.
- **Count what does not pass, not only what fails.** "318 of 328, 8 failures" hid two skips. The reconciliation now names all ten.
- **A tooling note.** In a JavaScript `String.replace`, a replacement text that contains `$'` inserts the rest of the string. The first throwaway apply doubled the workflow that way. A replacer function avoids it.

## Lacked

- **The installed workflow is the old one.** `.github/workflows/kaal-publishing.yml` lacks the step, so TC725 reports drift, and the guard protects no real run until the WIRE. The WIRE needs the Owner's own authorization. This Change does not open it.
- **npmjs's own trusted-publisher setting is still not readable.** The step compares the declaration with Engineering's configuration and the run, and npmjs remains the authority at stage (D3, D4).
- **No authorization in the required form exists yet.** Once wired, an rc.2 staging needs exactly `{github-actions, Kai-Hacks-AI/KAAL, kaal-publishing.yml, refs/heads/main}`. The rc.1 authorization (`"GitHub Actions"`, no `ref`) is historical and unchanged.

## Longed For

- **The promotion of CHG76, reviewed separately.** It brings `publishing.json`, the source step and the Cases to main. On main the new keys are inert until the WIRE, because the installed workflow does not read them. Main carries the TC725 drift from the promotion until the WIRE.
- **A WIRE proposed right after the promotion, as for CHG43** (#5295, then #5296), for the Owner's separate authorization. It copies `engineering/13-source/github/workflows/kaal-publishing.yml` byte for byte to `.github/workflows/kaal-publishing.yml`, which removes the drift.
- **Then the next step in the agreed order:** the PACKAGES publication gate and the controlled demonstration.

## Closed

The Change step is closed on its collector `kaal/engineering/stage-publisher-identity`. Nothing is claimed about `main` before the promotion. It makes no WIRE, live run, authorization, tag, pin, candidate, evaluation, staging or publication. The HOSTS rc.2 publication HOLD and GUIDES CHG30 BLK1 are unchanged.
