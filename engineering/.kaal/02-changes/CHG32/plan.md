---
id: CHG32
guid: 762c797f-e4d4-4a65-9f90-0d491f459878
---

# PLAN - staging is preceded by a preflight that establishes the registry and publisher facts, and blocks on anything missing or inconclusive

## Why

Owner direction for every 0.0.1-rc.1 (HOSTS, SHARES): release by the npmjs staging workflow only, no fallback to a manual publish, and before staging the following is established and verified: the package exists on npmjs; the trusted publisher is configured for this repository and workflow with staging-only permissions (npmjs offers no read of it: the stage request is the check, item 4); the target version is not already published; the registry and dist-tag match the release authorization; the workflow and its authorization guard are operational. Missing or inconclusive evidence blocks staging. A first manual publication of a new package stays valid; this applies to rc.1 and later releases of packages that already exist.

Today `kaal-publishing.yml` (CHG28, installed) checks the authorization against the checkout and `publishing.json` only. It reads nothing from the registry before staging and it cannot know how the trusted publisher is set up.

## From

`prepare publishing` guards the dispatch (main, revision, authorization, dist-tag rule, registry equality) and the tag protection, then Picks, Packs and verifies. It never looks at npmjs before `stage publishing`.

## To

1. **A preflight inside `prepare publishing`, before Pick and before any staging** (a marked `# preflight-begin` to `# preflight-end` block, so a Case can run it). It is part of the fail-fast gate; no new row and no new name. It runs in stage mode only.
2. **It interprets observations; it does not obtain them.** Its input is an observation of the package on the registry (the result of a HOSTS `view` of the package: whether it exists, its versions, its dist-tags), passed in as a file. HOSTS owns reading npmjs (BLK1); Engineering owns only what the facts must be. Until HOSTS supplies a read, the file is absent and the answer is UNKNOWN, which blocks. The HOSTS result exists (`viewPackage`, reached through the installed PACKAGES dependencies, which `prepare publishing` installs before the preflight), so the workflow takes the observation from it and adds no inline `npm view` (amendment 2); an inline read would be a substitute for the HOSTS result and is not used. npmjs has no non-mutating way to read a trusted publisher's configuration, so none is observed (item 4).
3. **Only public facts gate staging, each with its own outcome (PASS, FAIL or UNKNOWN):**
   - **package exists:** the registry observation says the package exists. Absent is FAIL: a package that does not exist yet is a first manual publication, which is separate and is not this workflow.
   - **target version not already published:** the version is not among the published versions. Published is FAIL; an observation that cannot say is UNKNOWN. Whether a version is already staged is not publicly observable and is not asked here.
   - **registry and dist-tag match the authorization:** the observation's registry equals the authorization's and `publishing.json`'s, and the authorization's dist-tag obeys the rule (a prerelease only under the prerelease tag). A difference is FAIL.
   - **workflow, guard and dispatch actor operational:** the guard block of CHG28 and CHG30 has passed in this run and the dispatch actor (`GITHUB_ACTOR`) is recorded. A missing actor is UNKNOWN.
3b. **Ship and Confirm keep their own jobs (Owner, CPO).** The preflight gates public prerequisites only. Whether staging is accepted or refused, and any already-staged version, is established by Ship through the authorized staging itself, which preserves the receipt (CHG30); a refusal is FAIL with npm's raw output. Confirm independently observes the publication afterwards. Nothing here pre-judges either.
4. **The trusted publisher is not a gate and is never GREEN here.** Successful staging shows that npmjs accepted the OIDC identity for that operation; it does not show the whole configuration, and no read of it exists. The preflight records the fact as `trustedPublisher: established by npmjs at stage` (outcome `AT_STAGE`), not PASS. The Owner's declaration of what was set up on npmjs is authorization, never verification; it is recorded beside the fact, so a reader sees both and that neither is an observation. The stage call sits in a marked `# stage-begin` to `# stage-end` block so a Case can run it. Since CHG30 the call is Ship's: the block runs `packages-tool.sh ship ... --registry ... --receipt` and writes `stage.json` (amendment 2: the workflow no longer calls `npm stage publish` itself, and npm's raw output is what Ship's receipt records as `npm.stdout` and `npm.stderr`). A refusal by npmjs at stage is FAIL and keeps npm's raw output in `stage.json` (field `npmOutput`, copied from the receipt, kept for a success too; a staging that wrote no receipt has no `stage.json`, as CHG30 item 2 says); the setting is fixed on npmjs and the workflow dispatched again. There is no manual fallback for rc.1 and later releases of existing packages.
5. **Any gating fact that is not PASS blocks staging.** FAIL and UNKNOWN both stop `prepare publishing` before Pick, so nothing that can write to the registry has run. The block writes `facts.json` (each fact with its outcome, reason and, for the trusted publisher, any Owner declaration) and the decision JSON and the summary list the same value. There is no manual fallback inside the workflow: a blocked rc.1 stays blocked until the evidence exists; the path is never skipped, softened or turned into a publish by hand.
6. **The workflow and its guard are operational** is shown by the existing guard Cases (TC49, TC601) and by the first dispatch, which is the Owner's separate go. The preflight does not claim it; it reports that its own block ran and what it found.
7. **Changes the workflow source and its Case only.** No WIRE (a later one replaces `.github/workflows/kaal-publishing.yml`, the Owner's own go), no npmjs setting, no trusted-publisher configuration, no staging, no publication. It is built after CHG30 on the same file, so the DO waits for CHG30's DO.

## Needs

| Block | Need | Owner |
| --- | --- | --- |
| [BLK1](blocks/BLK1-hosts-view-result.md) | A HOSTS result of viewing the package on the registry: whether it exists, its published versions and its dist-tags. Staged versions are not asked for. | HOSTS |

## Because

Staging is the step that cannot be undone quietly, and the Owner has ruled that it must not start on a guess. The preflight turns "we believe it is set up" into a stated fact or a stated gap.

## Cases

[TC604](gaps/GAP1-staging-is-preceded-by-a-preflight.case.test.ts) verifies [GAP1](gaps/GAP1-staging-is-preceded-by-a-preflight.md). RED today: the workflow has no preflight block. Amendment 2 changes TC604's stage Case only: it runs the `# stage-begin` block against a stubbed PACKAGES tool through `packages-tool.sh` (a canned Ship receipt with npm's exit code and output) and shows one Ship call, `stage.json` with `stageRun`, `dispatchedRevision` and `npmOutput` for an acceptance, a failing step with the raw output kept for a refusal, no other publish attempt, and no `stage.json` when Ship wrote no receipt. Its preflight Cases do not change.

## Out of scope

Reading npmjs (HOSTS), the trusted-publisher configuration, any staging or publication, the WIRE, the first run, and a first publication of a new package.
