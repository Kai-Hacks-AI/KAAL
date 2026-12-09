---
id: CHG32
guid: 762c797f-e4d4-4a65-9f90-0d491f459878
---

# PLAN - staging is preceded by a preflight that establishes the registry and publisher facts, and blocks on anything missing or inconclusive

## Why

Owner direction for every 0.0.1-rc.1 (HOSTS, SHARES): release by the npmjs staging workflow only, no fallback to a manual publish, and before staging the following is established and verified: the package exists on npmjs; the trusted publisher is configured for this repository and workflow with staging-only permissions; the target version is available; the registry and dist-tag match the release authorization; the workflow and its authorization guard are operational. Missing or inconclusive evidence blocks staging. A first manual publication of a new package stays valid; this applies to rc.1 and later releases of packages that already exist.

Today `kaal-publishing.yml` (CHG28, installed) checks the authorization against the checkout and `publishing.json` only. It reads nothing from the registry before staging and it cannot know how the trusted publisher is set up.

## From

`prepare publishing` guards the dispatch (main, revision, authorization, dist-tag rule, registry equality) and the tag protection, then Picks, Packs and verifies. It never looks at npmjs before `stage publishing`.

## To

1. **A preflight inside `prepare publishing`, before Pick and before any staging** (a marked `# preflight-begin` to `# preflight-end` block, so a Case can run it). It is part of the fail-fast gate; no new row and no new name. It runs in stage mode only.
2. **It interprets observations; it does not obtain them.** Its inputs are an observation of the package on the registry (the result of a HOSTS `view` of the package: whether it exists, its versions, its dist-tags) and an observation of the package's trusted publisher, both passed in as files. HOSTS owns reading npmjs (BLK1, BLK2); Engineering owns only what the facts must be. Until HOSTS supplies a read, the file is absent and the answer is UNKNOWN, which blocks. An inline `npm view` may supply the registry observation as a marked STOPGAP, as in CHG28, never as a substitute for the HOSTS result once it exists.
3. **Each fact is its own line of evidence with its own outcome (PASS, FAIL or UNKNOWN):**
   - **package exists:** the registry observation says the package exists. Absent is FAIL (a package that does not exist is a first publication and goes the manual route, not this workflow).
   - **target version available:** the version is on the registry neither published nor already staged. Published is FAIL. A registry observation that cannot say whether a staged version exists is UNKNOWN.
   - **registry and dist-tag match the authorization:** the observation's registry equals the authorization's and `publishing.json`'s, and the authorization's dist-tag obeys the rule (a prerelease only under the prerelease tag, as CHG28). A difference is FAIL.
   - **trusted publisher:** configured for this repository and the workflow file `kaal-publishing.yml`, environment blank, and staging-only (publishing and dist-tag changes not allowed). A different or wider configuration is FAIL; no observation, or one that cannot say, is UNKNOWN.
4. **Declaration is not verification (Owner).** The authorization may say what the Owner set up on npmjs (an Owner declaration is an authorization, as it is for `firstPublication` in CHG30). The preflight never accepts a declaration as the observation of the trusted publisher: with a declaration and no observation the fact is UNKNOWN. The declaration is recorded beside it in the decision, so a reader sees both and which one a verdict rests on.
5. **Any fact that is not PASS blocks staging.** FAIL and UNKNOWN both stop `prepare publishing` before Pick, so nothing that can write to the registry has run. The block writes `facts.json` (each fact with its outcome, reason and, for the trusted publisher, any Owner declaration) and the decision JSON and the summary list the same value. There is no manual fallback inside the workflow: a blocked rc.1 stays blocked until the evidence exists; the path is never skipped, softened or turned into a publish by hand.
6. **The workflow and its guard are operational** is shown by the existing guard Cases (TC49, TC601) and by the first dispatch, which is the Owner's separate go. The preflight does not claim it; it reports that its own block ran and what it found.
7. **Changes the workflow source and its Case only.** No WIRE (a later one replaces `.github/workflows/kaal-publishing.yml`, the Owner's own go), no npmjs setting, no trusted-publisher configuration, no staging, no publication. It is built after CHG30 on the same file, so the DO waits for CHG30's DO.

## Needs

| Block | Need | Owner |
| --- | --- | --- |
| [BLK1](blocks/BLK1-hosts-view-result.md) | A HOSTS result of reading the package on the registry: exists, published versions, dist-tags, and whether staged versions can be seen (`stagedVersions: null` today, so staged is UNKNOWN). | HOSTS |
| [BLK2](blocks/BLK2-hosts-trusted-publisher-read.md) | A HOSTS result of reading the package's trusted publisher: repository, workflow file, environment, and the permissions it allows. Until it exists the fact is UNKNOWN. | HOSTS |

## Because

Staging is the step that cannot be undone quietly, and the Owner has ruled that it must not start on a guess. The preflight turns "we believe it is set up" into a stated fact or a stated gap.

## Cases

[TC604](gaps/GAP1-staging-is-preceded-by-a-preflight.case.test.ts) verifies [GAP1](gaps/GAP1-staging-is-preceded-by-a-preflight.md). RED today: the workflow has no preflight block.

## Out of scope

Reading npmjs (HOSTS), the trusted-publisher configuration, any staging or publication, the WIRE, the first run, and a first publication of a new package.
