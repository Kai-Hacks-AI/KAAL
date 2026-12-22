# PLAN - CHG39, Ship delivers only when the release tag stands for the authorized artifact and is protected (completing REQ34)

## Intent

The CPO's handover (2026-12-22, after the CHG76 WIRE #5310): *"Proceed with the PLAN for completing the PACKAGES Ship gate, following the existing CHG62 and CHG35 decisions. Keep the controlled provenance demonstration a separate, narrowly scoped Change."*

[CHG35](../CHG35/plan.md) decided the gate and its Case. It delivered only the standalone check, `verify package tag` (REQ36, promoted in #5244). Its ACT names what was left: *"The Ship tag gate: BLK1 (Engineering's tag-protection observation, CHG62) and BLK2 (the pre-publication provenance relationship) are still open."* TC85 has been RED on main since then. This Change completes [REQ34](../../11-requirements/req34.md) on the PACKAGES side, with CHG35's three identities, its refusal conditions, its one function used twice, and its observation shape.

This PLAN proposes only. It authorizes no DO, WIRE, live dispatch, staging, tag or publication. The HOSTS rc.2 HOLD and GUIDES CHG30 BLK1 are unchanged.

## Current and target

| Gap | Current (main) | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-ship-delivers-whatever-the-release-tag-says.md) | Ship never reads the release tag, and refuses `--repository` and `--remote` as unrecognized. TC85 is RED. | Ship refuses unless M is named, the tag resolves to M in the repository of record, M is an ancestor of the delivering revision, and the content at M is the artifact. |
| [GAP2](gaps/GAP2-ship-reads-no-tag-protection-observation.md) | Ship reads only `--protection` (the destination's protections). Nothing shows the release tag is protected. | Ship reads Engineering's tag-protection observation (`--tag-protection`) and judges each field itself. |
| [GAP3](gaps/GAP3-the-precondition-is-not-one-reusable-function.md) | CHG35's "one function, used twice" does not exist. | `releaseGate` is exported, gives Ship's verdict on its own, and reuses `verifyTag` and bind's identity helper. |

## The gate

`releaseGate(receipt, authorization, {repository, remote, tagProtection})` in `scripts/release-gate.ts`. Ship calls it right after the authorization and publisher checks, before the policy, the destination or npm. It judges every condition, so that every reason is named, and FAIL takes precedence over UNKNOWN.

| Condition | FAIL | UNKNOWN |
| --- | --- | --- |
| Source commit M | `sourceRevision` missing, or not a full lowercase commit id | |
| Tag at M in the repository of record | no tag there (even if the local clone has one), or the tag resolves to another commit, naming both | no `--remote`, or it cannot be read (REQ36's rule, by `verifyTag` itself) |
| The repository | | no `--repository`, or it is not a git work tree |
| M and the delivering revision A | M is not an ancestor of `HEAD` | M is not in the repository |
| The content at M | its identity differs from the Pack receipt's | Pick cannot select the content at M (see D4) |
| Tag protection | the observation states FAIL, or a field contradicts: another repository of record, another ref, a target other than `tag`, an enforcement other than `active`, a rule missing, a bypass actor | no observation, not exactly one JSON object, an outcome other than PASS or FAIL, or `repository`, `rulesetId`, `target`, `enforcement`, `covers`, `rules` or `bypassActors` missing or malformed (D5) |

The tag is read from the repository of record, never from the local clone (CHG35 amendment 1). The content is read at M itself, not at a local tag. Ship asks no destination when the gate is not PASS.

## Decisions asked of the CPO

- **D1. Every delivery passes the gate, local and registry alike.** CHG35 decided this: *"the existing Ship Cases that deliver (TC69, the CHG30 and T4 Cases) gain a tagged repository in their fixture."* The DO completes those fixtures (see Ripple) and masks nothing. Narrowing the gate to registry deliveries would be a change of REQ34, so it is not proposed.
- **D2. BLK2 is met by what exists before publication; the controlled demonstration is a separate Change.** CHG62 amendment 3 established that the provenance commit P exists only after npm stages, and that the evidence before publication for the exact candidate is M, the dispatch, the tag, its protection and the artifact integrity.
  - The "required pre-publication provenance relationship" of REQ34 is therefore the relation Ship can establish before publication:
    - M is the tag's commit in the repository of record;
    - M is an ancestor of the delivering revision A;
    - the content at M is the artifact.
  - The provenance of the published artifact stays Confirm's: P equals the dispatch (CHG62 GAP9), with the verifier (CHG43) and the declared publisher (CHG38).
  - That the verifier works is shown before rc.2 by the separate controlled demonstration, which is a readiness block and not a Ship input.
  - REQ34 gains one paragraph saying so, proposed here for review and added in the DO; nothing else in it changes.

  > **What is established before publication (CHG39, D2).** The provenance commit npm attests to exists only after the version is staged, so no provenance of the exact candidate can be read before publication. The pre-publication relationship this requirement asks for is the one Ship can establish:
  > - the release tag resolves to M in the repository of record;
  > - M is an ancestor of the revision that carries the delivery;
  > - the content at M has the Pack receipt's identity.
  >
  > The provenance of the published artifact is verified afterwards by Confirm. That the verifier works is shown on controlled evidence before a release, apart from Ship. The protection of the tag is read from the consumer's observation of the live ruleset (`--tag-protection`), judged field by field.
- **D3. The delivering revision A is the repository's `HEAD`, and the gate does not judge whether the package changed between M and A (revised on the CPO's review).**
  - A is the revision the workflow checked out and dispatched from (D in CHG62). The gate requires M to be an ancestor of it.
  - **The evidence boundary.** The gate establishes that the artifact is exactly M's content: the identity at M equals the Pack receipt's. It does **not** establish that the package is unchanged at A, and it does not claim to.
    - A file changed at A that the package does not ship leaves the identity at M equal to the receipt's.
    - So does a receipt packed from M's content while A differs.
  - **The control that refuses a change between M and A is the dispatch guard** (Engineering CHG30, Case TC601). It is the first step of prepare publishing: `git diff` from M to the dispatched revision, over the package with `02-releases` excluded. It refuses before the PACKAGES install, the tag, the preflight, Pick, Pack and Ship, so before any registry read or write.
  - The guard is preserved as it is. The gate neither duplicates it nor replaces it, and its PASS report names the boundary ("not judged here: that is the dispatch guard's").
  - When the workflow packs from A, as it does, a shipped file changed at A also makes the identity at M differ from the receipt. The gate then refuses FAIL as well, as a second line, not as the control.
- **D4. When Pick cannot select the content at M, the gate gives UNKNOWN, not FAIL.** Nothing contradicts the artifact; the evidence just cannot be obtained.
  - Checked on main: Pick of `packages/kaal-hosts` exported from git, with no `node_modules`, gives the checkout's identity exactly (`sha512-EpHt…`, the content CHG37 bundled), so HOSTS rc.2 is unaffected.
  - Pick of `packages/kaal-guides` fails in both places, because its declared build needs `@kaihacksai/kaal-shares` installed. A GUIDES delivery through this gate would be UNKNOWN until the identity at M can be computed with its dependencies. That is GUIDES' later concern, stated here and not solved.
  - `bind` keeps its own reading (a Pick that cannot select is a discrepancy there).
- **D5. The observation is one more input file, `--tag-protection`,** as CHG35 named it, beside the unchanged `--protection`. Ship judges each field and never trusts the stated outcome alone: a stated PASS beside a bypass actor is FAIL.
  - **Bound to what Ship verified (revised on the CPO's review).** The observation names the repository of record it read, in one added field, `repository`. Ship requires it to equal, exactly, the `--remote` it verified the tag in. `covers` must equal the tag's ref. So an observation of a same-named ref in another repository cannot stand in.
    - There is no normalization of spellings: Engineering writes both values from one variable.
    - A different repository is FAIL, naming both. No repository stated, or no `--remote` to bind to, is UNKNOWN.
  - **Each field's handling:**

    | Field | UNKNOWN (missing or malformed) | FAIL (contradicts) |
    | --- | --- | --- |
    | `outcome` | missing, or anything but PASS or FAIL | FAIL |
    | `repository` | missing, empty or not text | not the `--remote` Ship verified |
    | `rulesetId` | missing, not a positive integer | |
    | `target` | missing or not text | text other than `tag` |
    | `enforcement` | missing or not text | text other than `active`, case included |
    | `covers` | missing or not text | another ref |
    | `rules` | missing or not a list | `update`, `deletion` or `non_fast_forward` absent |
    | `bypassActors` | missing or not a list | not empty |
    | the document | not exactly one JSON object | |

  - **Coordination with Engineering.** The contract CHG35 settled with CHG62 (`rulesetId, target, enforcement, covers, rules, bypassActors`, with a verdict) gains only `repository`. Engineering's tag-protection block already reads the rulesets of one repository, `github.repository` of `publishing.json`. From that one value it derives both the repository of record it passes to Ship as `--remote` (`https://github.com/<repository>.git`, as its tag block does today) and the observation's `repository`, so the two are the same string. It is the Engineering follow-on Change's to produce; this Change only reads it.

## Found while amending: bind cannot export a package that sits in a subfolder

- **The defect.** bind's `standsFor` (C10, on main) runs `git archive <tag>:<prefix>` inside the package folder. git limits an archive run in a subdirectory to that subdirectory, so the prefix is applied twice and the archive is empty.
- **Its effect.** On a repository where the package is at `packages/kaal-x`, which is the real layout, Pick finds no `package.json` and bind reports "identity: Pick cannot select the content at <tag>". It fails closed, but it never confirms.
- **Why it was not seen.** C10's Case (GAP2, pre-publication binding) builds its repository with the package at the root.
- **What this Change does.** The gate reuses this helper (D1, GAP3), so the DO fixes it once, for bind and the gate alike: the export runs from the repository's top level (`git rev-parse --show-toplevel`), with the same `<revision>:<prefix>`. That one line was checked by hand: from the subfolder the archive is empty; from the top it holds `package.json`.
- **The Case.** TC98's D3 test delivers a package inside a larger repository. It is RED on main and GREEN with the fix.
- **Not done here.** Confirm's own behaviour on the real layout is not rerun live; that belongs to the readiness revisit after this Change.

## Test Cases

- [TC98](gaps/GAP1-ship-delivers-whatever-the-release-tag-says.case.test.ts) verifies GAP1 with 8 tests:
  - a lightweight and an annotated tag at M stage, with npm asked once;
  - a local delivery passes, and without the tag is refused with the destination untouched;
  - no tag in the repository of record (also when only the local clone has it), or the tag at A, is FAIL naming the tag, M and A;
  - a missing, empty, short, uppercase or non-text `sourceRevision` is FAIL;
  - other content at M, or M not an ancestor of `HEAD`, is FAIL;
  - no `--repository`, a missing one, no `--remote`, an unreachable one, and M absent are each UNKNOWN, named;
  - FAIL wins over a concurrent UNKNOWN, with both reasons named;
  - **D3:** a package inside a larger repository, as on main, delivers. Where M is an ancestor that matches the receipt but the package changed at A (a shipped file, and an unshipped one), Engineering's own guard block, cut from the workflow source and not copied, refuses with "changed after the source revision". The gate, given the receipt packed from M, gives PASS in both, because that artifact is M's content, and its report names the boundary.
- [TC99](gaps/GAP2-ship-reads-no-tag-protection-observation.case.test.ts) verifies GAP2 with 5 tests:
  - ten contradictions are FAIL, including a stated PASS beside a bypass actor;
  - eleven missing or malformed observations are UNKNOWN, including two concatenated objects;
  - a contradiction wins over a concurrent gap;
  - **D5:** an observation of another repository of record, of the same record spelled otherwise, or under a GitHub name for a local record is FAIL naming both; the record's observation of another tag is FAIL;
  - **D5:** eleven missing or malformed `repository`, `rulesetId`, `target` and `enforcement` are UNKNOWN, naming the field; a well-formed `push` target and `Active` enforcement are FAIL.
- [TC100](gaps/GAP3-the-precondition-is-not-one-reusable-function.case.test.ts) verifies GAP3 with 2 tests:
  - `releaseGate` gives PASS and FAIL on its own, and Ship gives the same verdict, naming the gate;
  - the gate imports `verify-tag.ts` and `bind.ts`, holds no `ls-remote` or tag peeling of its own, and no PACKAGES script reads the rulesets API.
- **In every refusal, npm is never asked.** The fixture `release.fixture.ts` builds a picked and packed package whose source folder is a git repository (M, then A carrying `02-releases/`), a bare repository of record, and Ship's arguments with every other gate satisfied.

**Checked before this PLAN** (Linux, Node 24.24.0, main at `21051909`):

| Run | Result |
| --- | --- |
| The CHG39 Cases on main | RED, 0 of 15 pass (12 before the review, plus D3's one and D5's two) |
| The same Cases against a throwaway implementation of the gate (`release-gate.ts`, three Ship options and the call, bind's helper exported as `identityAt`) | GREEN, 15 of 15. With the export not yet run from the top, D3's test is UNKNOWN ("Pick cannot select the content"), which is how the bind defect was found. The throwaway was removed. |
| C10's bind Case with the throwaway, the export fix included | 4 of 4, unchanged |

**Ripple.** I ran the 15 PACKAGES Case files that call Ship or bind (Linux, one file at a time).
- **On main**, all pass except CHG35's TC85 (0 of 4).
- **With the throwaway**, TC85 passes 4 of 4, and C10 GAP2 (bind), CHG26, CHG34 and T17 are unchanged.
- **33 tests in 10 files turn RED.** They deliver, or deliver before they confirm, without a tagged repository or an observation, so the gate refuses them:

  | Case | Tests |
  | --- | --- |
  | C8 G1 (TC22) | 3 |
  | C8 G2 (TC23) | 6 |
  | CHG28 TC68 | 2 |
  | CHG28 TC69 | 3 |
  | CHG28 TC70 | 5 |
  | CHG38 TC95 | 1 |
  | CHG38 TC96 | 5 |
  | T24 | 6 |
  | T4 | 1 |
  | T5 | 1 |

  This is D1's consequence, not a defect.
- **What the DO does about them.** It completes their fixtures with a tagged repository, a repository of record and an observation, through one shared fixture under `11-requirements/fixtures/`. That way each test still meets the gate it is about.
- **No masking.** For every test whose assertion is about a refusal, the DO shows its failure message before and after, unchanged, as CHG38 did. TC69's "every gate refuses before npm is asked" is the one most at risk.
- **Engineering's Case files that stub Ship** (CHG29, CHG32) do not call this gate, and are rerun in the DO.

**Regression detection is shown in the DO, not assumed.** Each mutation must turn a CHG39 Case RED:
- (M1) the gate's call removed from Ship;
- (M2) the tag read from the local clone instead of the repository of record;
- (M3) the ancestry check removed;
- (M4) the identity at M removed;
- (M5) the observation's stated outcome trusted alone;
- (M6) one rule dropped from the required three;
- (M7) bypass actors ignored;
- (M8) UNKNOWN checked before FAIL;
- (M9) a malformed observation read as PASS.

## Needs (stated, not solved here)

**Engineering, a separate Change with its own WIRE**, after this one is promoted, as CHG76 followed CHG38:
- The `# tag-protection` block writes its observation in the shape above, with `repository` equal to the `--remote` it passes.
- The stage job checks out with full history, so M is present (`fetch-depth: 0`; it is depth 1 today).
- The stage job passes `--repository "$PACKAGE" --remote https://github.com/<repository>.git --tag-protection <file>` to Ship.
- CHG28's pattern-level `# protection-begin` second read of the rulesets is retired, as CHG62 amendment 3 recorded.

**Until that Engineering Change is wired, the live workflow cannot stage.** Ship refuses UNKNOWN for want of `--repository`. That is fail-closed, and no staging is authorized.

**The controlled provenance demonstration** (separate, narrow, offline: authentic, tampered and missing evidence) is the CPO's next separate Change and a readiness block for rc.2. It is not an input of this gate.

## Order

1. The collector `kaal/engineering/kaal-packages-chg39` is cut from main at `21051909`.
2. PLAN (this), for CPO review.
3. DO, for CPO review. It adds `release-gate.ts`, the Ship options and call, bind's exported helper, REQ34's paragraph, the enduring Case for REQ34, and the completed fixtures.
4. ACT, then promotion.
5. Then the Engineering Change and its WIRE, then the demonstration.

After both are delivered, the CPO revisits the rc.2 source pin, RH3 and the independent consumer demonstration.

## Out of scope

- Engineering's workflow.
- HOSTS.
- The demonstration.
- #5293.
- Any live dispatch, staging, tag creation or publication.
