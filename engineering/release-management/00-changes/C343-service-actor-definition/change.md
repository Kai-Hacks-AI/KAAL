# release/C343 PLAN: PUSH Actor Service: definition

## Reason
Handover 11, 1.3.3.3. This defines **Service**. Proposed purpose, not final: *maintain intended operation*. The Owner's context is broad: capabilities, Skills, scripts and libraries, online or offline, **not only published packages**. Service's precise responsibilities remain subject to review, so this PLAN states the purpose, the boundaries and the candidate responsibilities as questions; it does not decide them.

## What exists (verified) and what does not
- Detective practices that already maintain operation without being an Actor: the packed-artifact install trial (#2933) and KHAI's offline install check; the Controls readiness view (C304, file existence is not Proven); Guard's wiring checks; the nightly platform-coverage PLAN (C335, #3760, not activated); Testing's run-and-observe of Cases.
- `npm dist-tag` handling appears only in the publication model (C313), as `next` and `latest` set at publish.
- No Actor, Skill, script, library or Template for Service exists, and nothing defines it.

## Definition (proposed)
- **Purpose:** keep what is offered working as intended, and know when it is not, using semantic evidence, wherever it is offered and whether online or offline.
- **Boundaries (proposed, firm):** Service never creates a release tag, never publishes (Publish), never withdraws availability (Unpublish) and never deletes residue (Housekeeping). It holds **no authority over immutable release tags or published versions**. It is detective first: it reports and, only where a Job Definition authorizes a bounded repair, repairs.
- **Candidate responsibilities, each to be accepted, rejected or deferred by the Owner:** (a) verify an offered capability installs and works from its artifact, online and offline; (b) verify discovery (the Skill, AGENTS.md and README point to what is offered); (c) detect drift between what is offered and what the Controls and Testing evidence say; (d) maintain dist-tags to the intended version (repair, not removal); (e) detect an offered item that has gone out of date. Provisioning, maintenance cadence and decommissioning are **not** decided here and stay unresolved until the Owner reviews them.
- **Job Templates supplied (candidate):** `service-verify-operation` (detective only). A repairing Template is not proposed until responsibility (d) is accepted.
- **Expected Control Set, atomic:** the offered item is identified; the evidence is of the intended revision; each check ran to completion with integrity (execution complete and intact, never inferred); no equivalent Run completed. A missing fact is UNKNOWN.
- **Evidence:** a Report per offered item and revision; operation not observed is UNKNOWN, never healthy.
- **Consumer configuration:** Release owns which offered items are in scope and the cadence (Cron, CI, manual, as stations of the same Control through Guard).
- **Document location (proposed):** `packages/kaal-release/skills/kaal-release/references/push/service.md`.

## Open for review
The Owner's review of the five candidate responsibilities and the definition of Service's purpose (the CTO asked for it before drafting). Whether Service reuses the platform-coverage Control rather than owning one.

## Template shape (Controls C340, #3775) and conformance
Each supplied Template states: the workflow; the expected Control roles and whether each is required; the configuration a Definition may vary; and whether a Definition may add roles. For this Actor the roles are: item identified, evidence of the intended revision, check completed with integrity (required); scope and cadence are consumer parameters; Service adds no repairing role until the Owner accepts one. A Definition cannot carry its own workflow. A Release Definition conforms when Controls' supplied `judgeDefinitionConformance` answers PASS; FAIL or UNKNOWN does not authorize. Each Report must hold the evidence named above, bound to the revision acted on. Controls reads the ledger and never records it; recording once is Hosting's planned service and does not prevent a duplicate effect.

## Cases (drafts, RED today)
- T2336: the Service definition states its purpose and that it covers offered things beyond published packages, online and offline.
- T2337: it states the four boundaries (no tag creation, no publish, no withdrawal, no residue deletion) and no authority over release tags or published versions.
- T2338: it lists the candidate responsibilities as undecided, defines no provisioning, maintenance or decommissioning, and reads missing operation evidence as UNKNOWN.
Ids as assigned by Core (T2336 to T2338); provisional until the DO.

## Supplier and consumer
Content in Context by Consumer; Services and Standards from Supplier. The Actor supplies acceptable **standard Job Templates** (a template names its workflow, its expected Control Set and the configuration and variation it permits). **Release, as consumer, instantiates conforming Job Definitions**; several Definitions per Actor are allowed, and a consumer never redefines the supplier's service. The common Job model (Job Template, Job Definition, Job Run, Actor, Job Report) and the pure helpers are Controls' `job.md` and `job.mjs` (collector `kaal/controls/actor-job-contract`, not yet on main); this PLAN reads them from there and does not copy them. Detective judgement that an equivalent Run completed, prevention of a duplicate effect, and idempotent recording of a Report are three separate guarantees (Owner, 3 Dec); none of them stands for another.
## Not in this Change
A definition only. No DO, no Wiring, no workflow, no ruleset, permission or flag change, no activation, no publication, no use of the Publisher App key. No Controls or Hosting file is changed: the supplier-side Job Templates, strategies and library realization are Controls' own Change(s), coordinated with Controls (the supplier) and not drafted here. Technical realization (ledger format, recording mechanics) belongs to the CTO. The four PUSH PLANs are one family and are written to be read together; the purposes are proposed, not final, until the Owner reviews them.
