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
**Generic Actor semantics (not npmjs-specific):**
- **Purpose:** make a product or service available to its intended consumers, so that what is announced as available agrees with what is actually offered.
- **Selection:** a Work item is one offered thing at one frozen revision and one version, after the consumer's release gates up to the Owner's approval. **Exclusions:** anything not frozen and verified; anything already made available at that version; any action other than making available (withdrawal is Unpublish, keeping it working is Service, residue is Housekeeping).
- **Authority boundary:** Publish **creates availability** and nothing else: it holds no update, delete or withdrawal authority and shares no credential with Unpublish. Authority is the Owner's approval, bound to the Work, plus whatever creation-only credential the consumer grants.
- **Standard Job Templates (a different workflow is a different Template; a parameter variation is not):** candidates for review: `publish-to-registry` (freeze, verify, stage, approve, release to a package registry), `publish-service` (verify, approve, deploy a running service), `publish-offline-bundle` (verify, approve, distribute a file bundle). Release candidate versus stable is **not** a different workflow: it is a parameter of the same Template (the stamped prerelease and the channel), as are package, version and channel names.
- **Expected Control roles, atomic:** the Work is frozen at a named revision; what is offered is the thing verified (artifact identity); the Owner's approval names this Work; no equivalent Run completed (ledger Control, Controls' C333). Required unless stated; a Definition may add roles. Detective judgement, prevention of a duplicate effect and idempotent recording are three separate guarantees.
- **Evidence (Job Report):** what was offered, its identity and revision, the approval and the observed availability afterwards; missing or unread is UNKNOWN and UNKNOWN never authorizes.

**npmjs, the consumer context (Release's Job Definitions, not Actor semantics):** a Definition of `publish-to-registry` for the package registry. Tag `@kaihacksai/<name>@<version>` equals the published version and is created only by the Publisher App (creation-only; update, delete, non-fast-forward refused by the C255 rulesets, unverified live until the Owner's experiment); the Owner approves through the staged publish; dist-tags `next` and `latest` are channel parameters; the tag pattern, version equals tag, tagged commit on main and the trialled packed-artifact digest are the Control roles this consumer adds (C313 gate order). Release owns these Definitions, parameters, policy, key custody and the release ledger.

**Document location (proposed, confirmed in the DO):** `packages/kaal-release/skills/kaal-release/references/push/publish.md` in the Release Skill.

## Open for review
Which of the three candidate workflows are real needs now (only `publish-to-registry` has a consumer today); who records the Report once (Hosting's recording service, mechanics only).

## Template shape (Controls C340, #3775) and conformance
Each supplied Template states: the workflow; the expected Control roles and whether each is required; the configuration a Definition may vary; and whether a Definition may add roles. A Definition cannot carry its own workflow. A Release Definition conforms when Controls' supplied `judgeDefinitionConformance` answers PASS; FAIL or UNKNOWN does not authorize. Each Report holds the evidence named above, bound to the revision acted on. Controls reads the ledger and never records it; recording once is Hosting's planned service and does not prevent a duplicate effect. Separate authority does not prohibit reusable shared Controls: Controls are shared, authority and credentials are not. Conformance is semantic, not merely structural: a Control identifier alone does not show that a Control suits a required role, so a Definition names for each role the fact the Control judges and the evidence it reads, and conformance is judged on that, not on the identifier. No operational action and no residue class is implicitly authorized by a Template or a Definition.

## Cases (drafts, RED today)
- T2330: the Publish definition states its generic purpose (make a product or service available), selection and exclusions without naming a registry, and names creating availability as its only authority.
- T2331: the definition separates different workflows (distinct Templates) from parameter variations, states candidate versus stable as a parameter, and places npmjs in the consumer context section only.
- T2332: the definition shares no credential or authority with Unpublish, lists no update, delete or withdrawal among its actions, and reads missing evidence as UNKNOWN.
Ids as assigned by Core (T2330 to T2332); provisional until the DO.

## Supplier and consumer
Content in Context by Consumer; Services and Standards from Supplier. The Actor supplies acceptable **standard Job Templates** (a template names its workflow, its expected Control Set and the configuration and variation it permits). **Release, as consumer, instantiates conforming Job Definitions**; several Definitions per Actor are allowed, and a consumer never redefines the supplier's service. The common Job model (Job Template, Job Definition, Job Run, Actor, Job Report) and the pure helpers are Controls' `job.md` and `job.mjs` (collector `kaal/controls/actor-job-contract`, not yet on main); this PLAN reads them from there and does not copy them. Detective judgement that an equivalent Run completed, prevention of a duplicate effect, and idempotent recording of a Report are three separate guarantees (Owner, 3 Dec); none of them stands for another.
## Not in this Change
A definition only. No DO, no Wiring, no workflow, no ruleset, permission or flag change, no activation, no publication, no use of the Publisher App key. No Controls or Hosting file is changed: the supplier-side Job Templates, strategies and library realization are Controls' own Change(s), coordinated with Controls (the supplier) and not drafted here. Technical realization (ledger format, recording mechanics) belongs to the CTO. The four PUSH PLANs are one family and are written to be read together; the purposes are proposed, not final, until the Owner reviews them.
