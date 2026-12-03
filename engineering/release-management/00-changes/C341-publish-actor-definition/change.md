# release/C341 PLAN: PUSH Actor Publish: definition

## Reason
The Owner authorized (3 Dec, handover 11, 1.3.3.1) one definition PLAN per PUSH Actor. This defines **Publish**. Proposed purpose, not final: *make a product or service available*. Under USE KAAL the existing semantics and practices are retrieved first, then the gap is stated; no new functionality is invented here.

## What exists (verified in the repository, 3 Dec) and what does not
- Publication model (Owner, 2 Dec, recorded in release/C255 and C313): the SemVer version, the npm dist-tag and the GitHub tag are three separate things; the tag is `@kaihacksai/<name>@<version>`, equals the published version and is created only by the Publisher App; RC and stable come from the same commit with the prerelease stamped at publish; dist-tags are `next` and `latest`; the Owner approves through the npmjs staged publish.
- release/C255 (rulesets: creation-only for the App, immutability with an empty bypass list), release/C312 (scope), release/C313 (gate order: freeze tag, packed artifact, independent trial, stage, Owner approves RC, qualify, equivalence, Owner authorizes, stable) are PLANs in their collectors; none has a DO.
- Hosting C258 (#3507, collector `kaal/hosting/publisher-app`) is a PLAN with only the red Case `create-tags.red.mjs`; there is no `createTag` code on main or in that collector.
- The nearest working mechanism is KHAI's `publish-khai-cvi.yml` in another repository (strict tag pattern, build, offline install check, `npm stage publish` only on the Owner's dispatch).
- `Publisher App experiment` (Owner action, `/mnt/project-files/release/publisher-app-experiment.md`): no evidence yet. It tests creation authority only.
- No Skill, script, library or Job Template for Publish exists.

## Definition (proposed)
- **Purpose:** make a released artifact available: create its release tag and publish it to the registry under the Owner's approval, so that tag, published version and artifact agree.
- **Selection:** a Work item is one package at one frozen commit and one version, after C313's gates up to Owner approval. **Exclusions:** anything not frozen and trialled; any version already published; any tag action other than creation; unpublishing, deprecation, dist-tag repair (Unpublish, Service).
- **Authority boundary:** Publish **creates** only. The Publisher App holds tag creation and no update or delete (the C255 rulesets are the enforcement and are unverified live until the experiment is done). Publishing to the registry happens only through the Owner-approved staged publish. Publish never holds Unpublish's authority and shares no credential with it.
- **Job Templates the Actor supplies (standard):** `publish-release` (tag, stage, publish a frozen artifact: expected Control Set below) and `publish-candidate` (same, dist-tag `next`). Consumer Definitions may vary only the declared parameters (package, version, dist-tag, the Control combination policy).
- **Expected Control Set, atomic:** tag matches the strict pattern; package version equals the tag; the tagged commit is an ancestor of main; the packed artifact is the one trialled (digest); Owner approval of the stage is present; no equivalent Run completed (ledger Control from Controls' C333 plan). Detective Controls judge; the preventive guarantee against a duplicate effect is the registry's own refusal of a republished version and the recorded Report, and neither is claimed to follow from the other.
- **Evidence (Job Report):** tag, commit and artifact digest, the version, the approval, bound to the revision acted on; anything missing is UNKNOWN and UNKNOWN never authorizes.
- **Consumer configuration:** Release owns the Job Definitions, parameters, policy, key custody and the release ledger as content in KAAL's context; the Owner holds the App key.
- **Document location (proposed, confirmed in the DO):** `packages/kaal-release/skills/kaal-release/references/push/publish.md` in the Release Skill.

## Open for review
Whether `publish-candidate` and `publish-release` are two Templates or one with a dist-tag parameter; who records the Report once (Hosting's recording service is authorized as a PLAN, mechanics only).

## Template shape (Controls C340, #3775) and conformance
Each supplied Template states: the workflow; the expected Control roles and whether each is required; the configuration a Definition may vary; and whether a Definition may add roles. For this Actor the roles are: tag pattern, version equals tag, tagged commit on main, trialled artifact digest, Owner approval of the stage (all required); no-equivalent-Run ledger Control (required); extra Controls may be added by the consumer. A Definition cannot carry its own workflow. A Release Definition conforms when Controls' supplied `judgeDefinitionConformance` answers PASS; FAIL or UNKNOWN does not authorize. Each Report must hold the evidence named above, bound to the revision acted on. Controls reads the ledger and never records it; recording once is Hosting's planned service and does not prevent a duplicate effect.

## Cases (drafts, RED today)
- T2330: the Publish definition states its purpose, selection and exclusions, and names tag creation as its only tag authority.
- T2331: the definition names the standard Job Templates and the atomic expected Control Set, and the Control for each fact reads missing evidence as UNKNOWN.
- T2332: the definition shares no credential or authority with Unpublish and never lists update or delete of a tag among its actions.
Ids as assigned by Core (T2330 to T2332); provisional until the DO.

## Supplier and consumer
Content in Context by Consumer; Services and Standards from Supplier. The Actor supplies acceptable **standard Job Templates** (a template names its workflow, its expected Control Set and the configuration and variation it permits). **Release, as consumer, instantiates conforming Job Definitions**; several Definitions per Actor are allowed, and a consumer never redefines the supplier's service. The common Job model (Job Template, Job Definition, Job Run, Actor, Job Report) and the pure helpers are Controls' `job.md` and `job.mjs` (collector `kaal/controls/actor-job-contract`, not yet on main); this PLAN reads them from there and does not copy them. Detective judgement that an equivalent Run completed, prevention of a duplicate effect, and idempotent recording of a Report are three separate guarantees (Owner, 3 Dec); none of them stands for another.
## Not in this Change
A definition only. No DO, no Wiring, no workflow, no ruleset, permission or flag change, no activation, no publication, no use of the Publisher App key. No Controls or Hosting file is changed: the supplier-side Job Templates, strategies and library realization are Controls' own Change(s), coordinated with Controls (the supplier) and not drafted here. Technical realization (ledger format, recording mechanics) belongs to the CTO. The four PUSH PLANs are one family and are written to be read together; the purposes are proposed, not final, until the Owner reviews them.
