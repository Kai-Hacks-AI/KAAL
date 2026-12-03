# release/C343 PLAN: PUSH Actor Service: definition

## Reason
Handover 11, 1.3.3.3. This defines **Service**. Proposed purpose, not final: *maintain intended operation*. The Owner's context is broad: capabilities, Skills, scripts and libraries, online or offline, **not only published packages**. The Owner (CPO review, 3 Dec) accepted the five candidate responsibilities as initial applications and said Service may include provisioning, maintenance, recovery and decommissioning where necessary and explicitly authorized; no activation is authorized.

## What exists (verified) and what does not
- Detective practices that already maintain operation without being an Actor: the packed-artifact install trial (#2933) and KHAI's offline install check; the Controls readiness view (C304, file existence is not Proven); Guard's wiring checks; the nightly platform-coverage PLAN (C335, #3760, not activated); Testing's run-and-observe of Cases.
- `npm dist-tag` handling appears only in the publication model (C313), as `next` and `latest` set at publish.
- No Actor, Skill, script, library or Template for Service exists, and nothing defines it.

## Definition (proposed)
- **Service is an Actor, not a Control.** It does not merely detect deviation; it **maintains intended operation**. Detection is done by Controls (judgement) and Testing (observation) that Service reuses; what makes Service an Actor is that it acts, within explicit authorization, to keep, provision, recover or decommission the means by which what is offered operates.
- **Purpose:** keep what is offered operating as intended, wherever it is offered (capabilities, Skills, scripts, libraries, packages or services; online or offline).
- **Reuse, no new functionality:** judgement from Controls, execution and observation from Testing, wiring across stations (Manual, Hook, CI, Cron) from Guard; one concept, one implementation, different stations. No parallel discovery, runner or judgement is added.
- **Initial applications (the five candidates, accepted by the Owner as initial applications, not a closed list):** (a) verify an offered capability installs and works from its artifact, online and offline; (b) verify discovery (Skill, AGENTS.md and README point to what is offered); (c) detect drift between what is offered and what the Controls and Testing evidence say; (d) maintain channel pointers (dist-tags) at the intended version, as repair; (e) detect an offered item that has gone out of date.
- **Where necessary and explicitly authorized, Service also covers:** provisioning (making the means of operation exist), maintenance (updates, renewals), recovery (restoring operation after a failure) and decommissioning (retiring the *means of operation*, not withdrawing what is offered, which is Unpublish). Each is performed only under a Job Definition the Owner has authorized for that Work; absent that authorization the Run is detective and reports. This PLAN defines purpose and boundaries, not the policies.
- **Boundaries:** Service never creates a release tag, never publishes (Publish) and never withdraws availability (Unpublish); it does not delete operational residue (Housekeeping) and holds **no authority over immutable release tags or published versions**. A pointer move is Service when its intended outcome is to restore intended operation, Unpublish when it is to withdraw.
- **Standard Job Templates (candidates; genuinely different workflows):** `service-verify-operation` (detective), `service-maintain` (maintenance and pointer repair), `service-recover`, `service-provision`, `service-decommission`. Each acting Template requires the Owner's authorization role; a Definition may add roles.
- **Expected Control roles, atomic:** the offered item is identified; evidence is of the intended revision; each check ran to completion with integrity (execution complete and intact, never inferred); for an acting Template the authorization names the Work and the action; no equivalent Run completed. A missing fact is UNKNOWN.
- **Evidence:** a Report per item and revision: what was found, what was done, what was read back afterwards; operation not observed is UNKNOWN, never healthy.
- **Consumer configuration:** Release owns which offered items are in scope, the cadence and the authorized actions, as Definitions conforming to the Templates. **No activation is authorized by this PLAN.**
- **Document location (proposed):** `packages/kaal-release/skills/kaal-release/references/push/service.md`.

## Open for review
The first consumer Definitions to write (the detective one first); whether Service reuses the platform-coverage Control (C335) rather than owning one; the decommissioning policy per kind of means.

## Template shape (Controls C340, #3775) and conformance
Each supplied Template states: the workflow; the expected Control roles and whether each is required; the configuration a Definition may vary; and whether a Definition may add roles. A Definition cannot carry its own workflow. A Release Definition conforms when Controls' supplied `judgeDefinitionConformance` answers PASS; FAIL or UNKNOWN does not authorize. Each Report holds the evidence named above, bound to the revision acted on. Controls reads the ledger and never records it; recording once is Hosting's planned service and does not prevent a duplicate effect. Separate authority does not prohibit reusable shared Controls: Controls are shared, authority and credentials are not.

## Cases (drafts, RED today)
- T2336: the Service definition states it is an Actor that maintains intended operation (not a Control that only detects), and that it covers offered things beyond published packages, online and offline.
- T2337: it states the boundaries (no tag creation, no publish, no withdrawal, no residue deletion, no authority over release tags or published versions) and distinguishes decommissioning the means from withdrawing availability.
- T2338: it accepts the five candidates as initial applications, requires explicit authorization for every acting Template, reuses Guard, Controls and Testing without a parallel mechanism, and reads missing operation evidence as UNKNOWN.
Ids as assigned by Core (T2336 to T2338); provisional until the DO.

## Supplier and consumer
Content in Context by Consumer; Services and Standards from Supplier. The Actor supplies acceptable **standard Job Templates** (a template names its workflow, its expected Control Set and the configuration and variation it permits). **Release, as consumer, instantiates conforming Job Definitions**; several Definitions per Actor are allowed, and a consumer never redefines the supplier's service. The common Job model (Job Template, Job Definition, Job Run, Actor, Job Report) and the pure helpers are Controls' `job.md` and `job.mjs` (collector `kaal/controls/actor-job-contract`, not yet on main); this PLAN reads them from there and does not copy them. Detective judgement that an equivalent Run completed, prevention of a duplicate effect, and idempotent recording of a Report are three separate guarantees (Owner, 3 Dec); none of them stands for another.
## Not in this Change
A definition only. No DO, no Wiring, no workflow, no ruleset, permission or flag change, no activation, no publication, no use of the Publisher App key. No Controls or Hosting file is changed: the supplier-side Job Templates, strategies and library realization are Controls' own Change(s), coordinated with Controls (the supplier) and not drafted here. Technical realization (ledger format, recording mechanics) belongs to the CTO. The four PUSH PLANs are one family and are written to be read together; the purposes are proposed, not final, until the Owner reviews them.
