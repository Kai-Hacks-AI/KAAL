---
id: CHG76
guid: 5fb668ea-e769-4e15-a1ff-47d091e7423d
---

# PLAN - a staging run is refused unless the publisher the authorization declares is the configured one and this run

## Why

The CPO decided this on the PACKAGES CHG38 PLAN review (#5302):

> Engineering must separately check the authorized repository, workflow and ref against its actual publishing configuration and execution context before staging, not discover a mismatch only after publication. Keep that in a separate Engineering Change/WIRE; no duplicated PACKAGES logic.

CHG38 (on main since #5305, `86e61a27`) makes Ship refuse a staged release whose authorization does not declare `provider`, `repository`, `workflow` and `ref`. Confirm then compares that declaration with the provenance. Neither can know which run it is in, so a mismatch between the declaration and the run still shows only when npm refuses at stage, or at Confirm after publication. This PLAN proposes only. Nothing here authorizes a WIRE, a live run, a tag, an authorization, a staging or a publication. The HOSTS rc.2 HOLD and GUIDES CHG30 BLK1 are unchanged.

## From

- **The guard** (`# guard-begin`) requires `GITHUB_REF` to be `refs/heads/main`, as a literal.
- **The preflight** records the authorization's `trustedPublisher` as `AT_STAGE` and never judges it, because npmjs offers no read of its trusted-publisher setting (CHG32, TC604).
- **`publishing.json`** states only `github.repository`. Nothing in Engineering states the workflow file, the ref or the provider as configuration.
- **What happens today.** An authorization that declares another repository, workflow or ref, or the rc.1 form (`"provider": "GitHub Actions"`, no `ref`), passes prepare publishing.
  - On a staged release, Ship refuses an undeclared part or an unknown provider (REQ37), but nothing compares a declared value with this run.
  - A declared repository or ref that differs from the run is discovered only by npm at stage (repository and workflow) or by Confirm after publication (ref).

## To

**1. `publishing.json` states the publisher of record** (GAP2):

```json
"github": { "provider": "github-actions", "repository": "Kai-Hacks-AI/KAAL", "workflow": "kaal-publishing.yml", "ref": "refs/heads/main", "releaseTagPattern": "refs/tags/@kaihacksai/kaal-*@*" }
```

The existing keys keep their meaning and the readers that use them are unchanged.

**2. A new step of prepare publishing, `# publisher-begin ... # publisher-end`** (GAP1, GAP2).
- **Where it runs.** It runs in stage mode, right after the guard and before the PACKAGES install, the release tag, the preflight and Pick, so nothing has been installed, read from the registry or packed when it judges. It does not continue on error, and stage publishing already needs prepare publishing.
- **The three sources it compares.**
  - **The authorization:** `trustedPublisher.{provider, repository, workflow, ref}`.
  - **`publishing.json`:** `github.{provider, repository, workflow, ref}`.
  - **This run:**
    - the provider is `github-actions` when `GITHUB_ACTIONS` is `true`;
    - the repository is `GITHUB_REPOSITORY`;
    - the workflow and ref are the file name and ref of `GITHUB_WORKFLOW_REF` (`<owner>/<repo>/.github/workflows/<file>@<ref>`). That variable must name the same repository as `GITHUB_REPOSITORY` and the same ref as `GITHUB_REF`.
- **The rule, in order.**

  | Situation | Verdict |
  |---|---|
  | Any of the cases listed below this table | **FAIL**, exit 1 |
  | Otherwise, the context cannot be read (see below) | **UNKNOWN**, exit 2 |
  | Otherwise | **PASS** |

  - **FAIL** covers each of these cases:
    - The authorization declares no `trustedPublisher` object.
    - The authorization leaves a part out.
    - A declared part is not exactly the configured value as JSON text, for example whitespace, a trailing newline, other case, a number, an array, an object, `null` or `constructor`.
    - `publishing.json` cannot be read, or does not state a part as text.
    - This run's part differs from the configured one, for example in a fork, from a copy of the workflow under another name, or on another ref.
    - This run's own variables contradict each other.
    - The authorization cannot be read.
  - **UNKNOWN**: `GITHUB_ACTIONS` is not `true`, `GITHUB_REPOSITORY`, `GITHUB_REF` or `GITHUB_WORKFLOW_REF` is not set, or `GITHUB_WORKFLOW_REF` is not of the form above.
  - FAIL is checked before UNKNOWN, and every reason is named in one run, not only the first.
- **What it writes.** It writes `publisher={outcome, reasons}` as a step output, and a summary table of part, the authorization's value, `publishing.json`'s value and this run's value.
- **Confirm mode is not judged here.** Confirm compares the declaration kept with the staging run against the provenance (PACKAGES REQ37).

## Because

The run is the only place where all three facts meet, so a mismatch is caught there, before anything can stage, instead of after the Owner's approval on npmjs. Exact equality with a configured value needs no PACKAGES knowledge. Whether a part is meaningful text, and which providers exist, stay PACKAGES' judgement in Ship. Here a value is only the configured one or not. FAIL is for contradictory or missing declarations, UNKNOWN for a context that cannot be read, and neither is ever PASS.

## Decisions asked of the CPO

- **D1. The configuration of record is `publishing.json`.** It gains `github.provider`, `github.workflow` and `github.ref`.
  - The alternative was to compare the authorization only with the run. That would let a run from a renamed workflow or another ref pass whenever the authorization were written to match it.
  - The guard keeps its literal ref. TC782 checks that the literal and `github.ref` agree.
- **D2. An incomplete `publishing.json` is FAIL, not UNKNOWN.** It is Engineering's own configuration, not an observation, so a part it does not state is a defect to fix. UNKNOWN is kept for the execution context.
- **D3. A separate step, not a preflight fact.** The preflight's `trustedPublisher` fact stays `AT_STAGE`, because npmjs's own trusted-publisher setting is still not readable. This step judges the declaration against the configuration and the run, which the preflight never claimed to do. TC604 (CHG32) stays unchanged and GREEN.
- **D4. The provider of this run is `github-actions` only when `GITHUB_ACTIONS` is `true`.**
  - That is the only provider this workflow runs under, and the name is the configured one, not a table lookup.
  - npm's trusted publisher itself checks the repository and the workflow file, not the ref. The ref stays KAAL's control: the guard before staging, and the provenance at Confirm.

**Consequence for rc.2.** Once wired, a HOSTS rc.2 staging needs an authorization that declares exactly `{"provider": "github-actions", "repository": "Kai-Hacks-AI/KAAL", "workflow": "kaal-publishing.yml", "ref": "refs/heads/main"}`. The rc.1 authorization (`"GitHub Actions"`, no `ref`) is historical and is not changed. Its form would be refused for any new staging, which is the intended answer. This PLAN does not create or select the rc.2 authorization.

## Test Cases

[TC781](gaps/GAP1-staging-compares-the-declared-publisher-with-this-run.case.test.ts) verifies [GAP1](gaps/GAP1-staging-compares-the-declared-publisher-with-this-run.md). It runs the real marked block of the workflow source in a temporary folder with a written `publishing.json` and authorization, a faked GitHub Actions context, and a fake `npm` that records any call. In 11 tests it covers:
- the agreeing PASS, stated part by part;
- each part declared differently;
- no `trustedPublisher`, and each part left out;
- malformed values;
- several failures named in one run;
- each part missing from `publishing.json`, and a whitespace one;
- a fork, another workflow file and another ref, each named as "this run";
- `GITHUB_WORKFLOW_REF` contradicting the repository or the ref;
- each unreadable context as UNKNOWN (exit 2);
- an unreadable authorization or `publishing.json` stopping staging, never PASS;
- confirm mode not judged.

In every case where staging is stopped, `npm` is never called.

[TC782](gaps/GAP2-the-comparison-stops-staging-and-the-configuration-states-the-publisher.case.test.ts) verifies [GAP2](gaps/GAP2-the-comparison-stops-staging-and-the-configuration-states-the-publisher.md). In 4 tests on the workflow source and the real `publishing.json`, it checks:
- the step's place: in prepare, after the guard, and before `npm ci`, the tag, the preflight and Pick;
- that nothing passes it: stage mode only, no `continue-on-error`, `needs: prepare-publishing`, and exactly the four dispatch inputs of today;
- that the block holds no `packages-tool`, `node`, `kaal-packages` or `PROVIDERS`;
- that `publishing.json` states the four parts, with the guard's ref equal to `github.ref`.

**Checked before this PLAN** (Linux, Node 24.24.0, main at `86e61a27`):

| Run | Result |
|---|---|
| CHG76 Cases on main | RED, 0 of 15 pass |
| CHG76 Cases against a throwaway implementation of the step and of `publishing.json` | GREEN, 15 of 15. The throwaway was removed. |
| The 47 Engineering Case files that read the publishing workflow, its scripts, the PACKAGES tool or `publishing.json`, on main | 318 of 328 pass |
| The same files with the throwaway | 318 of 328 pass, with the same 8 failures by name |

So the throwaway changes no other Case. TC604 stays GREEN.

**Regression detection is shown in the DO, not assumed.** For each mutation of the DO's source, the DO records that a CHG76 Case is RED against it:
- (M1) the block's FAIL exit replaced by 0;
- (M2) the comparison done in the shell after `jq -r`, which accepts a trailing newline;
- (M3) the `ref` part dropped;
- (M4) the comparison with this run removed;
- (M5) UNKNOWN read as PASS;
- (M6) `continue-on-error` added, or the step moved after `npm ci`;
- (M7) `publishing.json` `github.workflow` changed.

## Drift and WIRE

The DO changes the workflow source, so TC725 (live workflows follow the standard) reports `FAIL kaal-publishing.yml workflow-drift` until the WIRE. This was checked on the throwaway:
- on main, TC725 passes;
- with the source changed, it fails;
- with the live file a copy of the source, it passes again.

The collector carries that drift, and so does main from the promotion until the WIRE. The WIRE of `.github/workflows/kaal-publishing.yml` is a separate PR that copies the source byte for byte. It activates the stage guard for real runs, so it needs the Owner's own go. Engineering proposes it right after the promotion, as CHG43 did (#5295, then #5296), and returns it for separate authorization. `publishing.json` takes effect on main at the promotion. The live workflow before the WIRE does not read the new keys, so the promotion alone changes no run.

## Order

The collector is `kaal/engineering/stage-publisher-identity`, cut from main at `86e61a27`. The steps:
1. PLAN (this), for CPO review.
2. DO, for CPO review: the step and `publishing.json`, with the mutations above.
3. ACT.
4. Promotion through the merge queue.
5. WIRE, with the Owner's go.

## Out of scope

- Any change to PACKAGES or HOSTS. Ship's and Confirm's judgement of the declaration stays PACKAGES CHG38.
- npmjs's trusted-publisher setting.
- The rc.2 authorization or any candidate.
- The publication gate and demonstration.
- Any staging, tag or publication, and the WIRE itself.

## Amendment 1 - the CPO's refinements on the PLAN approval (#5306), made in the DO

The CPO approved the PLAN with D1 to D4 accepted, and asked for three refinements in the DO:

1. **Precedence of FAIL over UNKNOWN is exercised, not only stated.** TC781 adds runs where a FAIL and an UNKNOWN hold at once. In each, the verdict is FAIL (exit 1) and both reasons are kept:
   - a different declaration with no GitHub Actions run;
   - an undeclared part with no workflow ref;
   - an incomplete `publishing.json` with a malformed workflow ref;
   - a malformed authorization with no repository.

   Each UNKNOWN run also asserts that nothing else is held against it.
2. **Unreadable or malformed configuration and authorization are exactly FAIL** (exit 1, verdict FAIL, named), never only "not PASS". For the authorization this covers invalid JSON, an empty file, an array, text, `null` and a number. For `publishing.json` it covers invalid JSON, an empty file, an array, `github` as text, `github` as `null`, and no `github` at all.
3. **The regression figures are reconciled by name.** Of the 328 tests in the 47 Engineering Case files, 318 pass, 8 fail and 2 are skipped. The two skips are CHG1's, whose reasons start with UNKNOWN: "the policy names no authorized Publisher identity yet" and "no rulesets export was passed". The eight failures are listed by file in the DO. They are identical on main, against the throwaway, and against this DO.
