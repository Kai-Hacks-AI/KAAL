# release/C344 PLAN: PUSH Actor Housekeeping: definition

## Reason
Handover 11, 1.3.3.4. This defines **Housekeeping**. Proposed purpose, not final: *remove unnecessary operational residue*.

## What exists (verified) and what does not
- Prose only: `engineering/change-isolation/first-use-acceptance.md` says trial collectors and work branches are housekeeping and are deleted only with the Owner's approval; `release/C61` (show WIP settled) describes branch cleanup as Lean housekeeping, not an inactivity measure, and names work-item branches (`kaal/`, `hotfix/`, `wire/` namespaces) as carrying one piece of work each.
- Residue observed in this project: merged and settled collectors, trial branches, non-release experiment tags and rulesets (the Publisher App experiment leaves some, by design), stale work branches.
- `.kaal/config/guard/push.md` and `engineering/github/push-check.sh` are the pre-push Guard hook: a name clash, **not** a PUSH Actor.
- No Actor, Skill, script, library or Template exists.

## Definition (proposed)
- **Purpose:** remove what is no longer needed of the operation (branches, collectors, temporary tags, rulesets and artifacts of finished work or experiments) without removing anything needed.
- **Selection by semantic evidence, not Git facts alone (USE KAAL):** residue is what KAAL's own content shows settled (a Change whose delivery is complete, an experiment recorded as concluded), a candidate set judged detectively before any deletion. **Exclusions:** anything with unfinished work, anything referenced as evidence, anything the evidence cannot show settled (UNKNOWN is never residue).
- **Authority boundary:** Housekeeping has **no authority over immutable release tags or published versions** (Publish, Unpublish). Today deletion needs the Owner's approval; that is preserved: a Job Definition may authorize only the bounded classes the Owner names, per class, and a class not named stays Owner-approved by hand.
- **Job Templates supplied:** `housekeeping-identify` (detective: produce the residue candidate set with evidence) and `housekeeping-remove` (acts only on an Owner-approved set).
- **Expected Control Set, atomic:** each candidate is of a named class; settled evidence is present and of the right revision; nothing references it as evidence or unfinished work; the set approved is the set acted on (digest); no equivalent Run completed.
- **Evidence:** the candidate set, the approval, what was removed, what remained, read back; unread is UNKNOWN.
- **Consumer configuration:** Release owns the classes, policy and cadence.
- **Document location (proposed):** `packages/kaal-release/skills/kaal-release/references/push/housekeeping.md`.

## Open for review
Which residue classes the Owner would ever pre-authorize; whether `housekeeping-identify` belongs to Controls' strategy library as a generic residue judge or stays Release's consumer content.

## Template shape (Controls C340, #3775) and conformance
Each supplied Template states: the workflow; the expected Control roles and whether each is required; the configuration a Definition may vary; and whether a Definition may add roles. For this Actor the roles are: candidate of a named class, settled evidence, no reference as evidence or unfinished work, approved set equals acted set (required for remove; identify needs the first three); extra Controls may be added. A Definition cannot carry its own workflow. A Release Definition conforms when Controls' supplied `judgeDefinitionConformance` answers PASS; FAIL or UNKNOWN does not authorize. Each Report must hold the evidence named above, bound to the revision acted on. Controls reads the ledger and never records it; recording once is Hosting's planned service and does not prevent a duplicate effect.

## Cases (drafts, RED today)
- T2339: the Housekeeping definition states its purpose and that residue is judged from semantic evidence, with UNKNOWN never counted as residue.
- T2340: it states it has no authority over release tags or published versions, and that the Guard pre-push hook is not this Actor.
- T2341: it separates identification from removal, requires the removed set to equal the approved set, and preserves the Owner's approval for every class not named.
Ids as assigned by Core (T2339 to T2341); provisional until the DO.

## Supplier and consumer
Content in Context by Consumer; Services and Standards from Supplier. The Actor supplies acceptable **standard Job Templates** (a template names its workflow, its expected Control Set and the configuration and variation it permits). **Release, as consumer, instantiates conforming Job Definitions**; several Definitions per Actor are allowed, and a consumer never redefines the supplier's service. The common Job model (Job Template, Job Definition, Job Run, Actor, Job Report) and the pure helpers are Controls' `job.md` and `job.mjs` (collector `kaal/controls/actor-job-contract`, not yet on main); this PLAN reads them from there and does not copy them. Detective judgement that an equivalent Run completed, prevention of a duplicate effect, and idempotent recording of a Report are three separate guarantees (Owner, 3 Dec); none of them stands for another.
## Not in this Change
A definition only. No DO, no Wiring, no workflow, no ruleset, permission or flag change, no activation, no publication, no use of the Publisher App key. No Controls or Hosting file is changed: the supplier-side Job Templates, strategies and library realization are Controls' own Change(s), coordinated with Controls (the supplier) and not drafted here. Technical realization (ledger format, recording mechanics) belongs to the CTO. The four PUSH PLANs are one family and are written to be read together; the purposes are proposed, not final, until the Owner reviews them.
