# release/C342 PLAN: PUSH Actor Unpublish: definition

## Reason
Handover 11, 1.3.3.2. This defines **Unpublish**. Proposed purpose, not final: *withdraw availability*. Retrieved first, defined second.

## What exists (verified) and what does not
- `references/npm.md` (Release Skill) step "Recover": `npm deprecate <package>@<version> "<message>"` marks a version as not to be used, then a fixed version is released; the same file says a published version cannot be unpublished in practice and that unpublishing is possible only under the registry's narrow rules.
- The C255 design makes release tags immutable: a ruleset forbids tag update and deletion with an **empty bypass list**, so no actor, the Publisher App included, can remove or move a tag. Removing one is a ruleset change by the Owner, by hand, one at a time.
- C313's gate order ends at stable; nothing in the repository defines withdrawal after publication. No Skill, script, library or Template exists.
- Outside the registry, withdrawing availability also applies to anything KAAL offers (a Skill, a script, a released document), not only packages.

## Definition (proposed)
- **Purpose:** withdraw availability of something previously made available, in the least destructive adequate form, so that consumers are no longer led to use it.
- **Forms, from least to most destructive (Owner chooses the form per Work):** (1) deprecate with a message; (2) move a dist-tag off the withdrawn version (see the open question on Service); (3) registry unpublish where the registry's rules allow; (4) removal of a GitHub tag, which needs the Owner's ruleset change and is not an Actor action. A form not named is not allowed.
- **Authority boundary:** Unpublish is **Owner-gated and never held by Publish or the Publisher App**: separate credential, separate Job Definitions, no shared Control Set. Authorization is the Owner's explicit approval bound to package, version, form and reason; no automatic trigger authorizes it.
- **Selection:** a published version named by the Owner with a reason. **Exclusions:** never an unpublished or unreleased candidate (that is Housekeeping), never a mass withdrawal in one Run, never a version a later stable still depends on without the Owner seeing that fact.
- **Job Templates supplied:** `unpublish-deprecate` and `unpublish-registry-removal`; the second is the narrow case and always needs the stricter Control Set.
- **Expected Control Set, atomic:** the target exists as published (observed, not assumed); the Owner approval names this exact target and form; the form is permitted by the registry's current rules (a fact read at the time); dependents are known or UNKNOWN; no equivalent Run completed.
- **Evidence:** the registry's state before and after, the approval, the reason; a state not read back is UNKNOWN.
- **Consumer configuration:** Release owns the Job Definitions and the approval policy; the Owner holds the credential.
- **Document location (proposed):** `packages/kaal-release/skills/kaal-release/references/push/unpublish.md`.

## Open for review
Whether moving a dist-tag is Unpublish (withdrawing availability) or Service (maintaining intended operation): proposed as Unpublish when it removes availability and Service when it repairs it. Whether form (4) is ever an Actor action.

## Template shape (Controls C340, #3775) and conformance
Each supplied Template states: the workflow; the expected Control roles and whether each is required; the configuration a Definition may vary; and whether a Definition may add roles. For this Actor the roles are: target observed as published, Owner approval naming target and form, registry rule for the form (all required); dependents known (required for registry removal, optional for deprecate); extra Controls may be added. A Definition cannot carry its own workflow. A Release Definition conforms when Controls' supplied `judgeDefinitionConformance` answers PASS; FAIL or UNKNOWN does not authorize. Each Report must hold the evidence named above, bound to the revision acted on. Controls reads the ledger and never records it; recording once is Hosting's planned service and does not prevent a duplicate effect.

## Cases (drafts, RED today)
- T2333: the Unpublish definition lists exactly the permitted forms and no other, and names the Owner as the only authority for each.
- T2334: the definition shares no credential, Template or Control Set with Publish, and names that the Publisher App holds no Unpublish authority.
- T2335: every Control of the Set reads an unread registry state or a missing approval as UNKNOWN, and UNKNOWN never authorizes.
Ids as assigned by Core (T2333 to T2335); provisional until the DO.

## Supplier and consumer
Content in Context by Consumer; Services and Standards from Supplier. The Actor supplies acceptable **standard Job Templates** (a template names its workflow, its expected Control Set and the configuration and variation it permits). **Release, as consumer, instantiates conforming Job Definitions**; several Definitions per Actor are allowed, and a consumer never redefines the supplier's service. The common Job model (Job Template, Job Definition, Job Run, Actor, Job Report) and the pure helpers are Controls' `job.md` and `job.mjs` (collector `kaal/controls/actor-job-contract`, not yet on main); this PLAN reads them from there and does not copy them. Detective judgement that an equivalent Run completed, prevention of a duplicate effect, and idempotent recording of a Report are three separate guarantees (Owner, 3 Dec); none of them stands for another.
## Not in this Change
A definition only. No DO, no Wiring, no workflow, no ruleset, permission or flag change, no activation, no publication, no use of the Publisher App key. No Controls or Hosting file is changed: the supplier-side Job Templates, strategies and library realization are Controls' own Change(s), coordinated with Controls (the supplier) and not drafted here. Technical realization (ledger format, recording mechanics) belongs to the CTO. The four PUSH PLANs are one family and are written to be read together; the purposes are proposed, not final, until the Owner reviews them.
