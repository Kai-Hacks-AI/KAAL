# release/C344 PLAN: PUSH Actor Housekeeping: definition

## Reason
Handover 11, 1.3.3.4. This defines **Housekeeping**. Proposed purpose, not final: *remove unnecessary operational residue*.

## What exists (verified) and what does not
- Prose only: `engineering/change-isolation/first-use-acceptance.md` says trial collectors and work branches are housekeeping and are deleted only with the Owner's approval; `release/C61` (show WIP settled) describes branch cleanup as Lean housekeeping, not an inactivity measure, and names work-item branches (`kaal/`, `hotfix/`, `wire/` namespaces) as carrying one piece of work each.
- Residue observed in this project: merged and settled collectors, trial branches, non-release experiment tags and rulesets (the Publisher App experiment leaves some, by design), stale work branches.
- `.kaal/config/guard/push.md` and `engineering/github/push-check.sh` are the pre-push Guard hook: a name clash, **not** a PUSH Actor.
- No Actor, Skill, script, library or Template exists.

## Definition (proposed)
**Generic Actor semantics (not KAAL-specific):**
- **Operational residue, generically:** whatever an operation has left behind that no longer serves any intended purpose of that operation and whose continued existence has a cost or a risk (clutter, confusion, exposure, wasted resources), and whose removal loses nothing still needed.
- **Purpose:** remove unnecessary operational residue without removing anything needed.
- **Judgement is not reinvented.** What counts as residue is judged by Controls (reusable judgement over semantic evidence: settled, unreferenced, of a stated class), never by an ad hoc rule inside the Actor. Housekeeping acts on what the Controls judge; the Actor adds no judgement.
- **Identification and removal can be separate Jobs.** Identification (a detective Job producing the candidate set with its evidence) and removal (an acting Job over an approved set) are different Job Definitions and may be commissioned, authorized and scheduled independently. Removal acts only on a set that identification produced and that was approved, and **the removal Job rechecks each candidate's eligibility against current evidence immediately before acting**: approval can outlive the evidence it rested on, even when the candidate is still at the same revision. A candidate that is no longer eligible (for example it has gained an active reference) is left in place and reported, never removed on the strength of the earlier approval.
- **Authority boundary:** Housekeeping has **no authority over immutable release tags or published versions** (Publish, Unpublish, Service). **No residue class is pre-authorized by this PLAN.** Today deletion needs the Owner's approval and that is preserved; a class becomes authorizable only when the Owner names it in a Job Definition, per class.
- **Standard Job Templates (workflows that genuinely differ):** `housekeeping-identify` (detective) and `housekeeping-remove` (acts on an approved set). Class, scope and cadence are parameters, not Templates.
- **Expected Control roles, atomic:** each candidate is of a named class (Controls); settled evidence is present and of the right revision; nothing references the candidate as evidence or unfinished work; for removal, the approved set is the upper bound of the acted set (digest), every acted candidate is eligible again on current evidence at the time of acting (recheck), and the Owner's authorization names the class; no equivalent Run completed.
- **Evidence:** the candidate set, the approval, what was removed, what remained, read back; unread is UNKNOWN, and UNKNOWN is never residue.

**KAAL consumer examples (Release's Definitions, not Actor semantics):** merged and settled collectors, trial and work branches, non-release experiment tags and rulesets (the Publisher App experiment leaves some by design), temporary artifacts. Existing practice retrieved: `engineering/change-isolation/first-use-acceptance.md` (trial collectors and work branches are housekeeping, deleted only with the Owner's approval) and `release/C61` (WIP cleanup, Lean housekeeping, not an inactivity measure; `kaal/`, `hotfix/` and `wire/` are work-item namespaces). `.kaal/config/guard/push.md` and `engineering/github/push-check.sh` are the pre-push Guard hook, not this Actor.

**Consumer configuration:** Release owns the classes, policy and cadence for KAAL.
**Document location (proposed):** `packages/kaal-release/skills/kaal-release/references/push/housekeeping.md`.

## Open for review
Which residue classes the Owner would ever authorize (none are pre-authorized here); whether the residue-class judges live in Controls' library or stay Release's consumer content.

## Template shape (Controls C340, #3775) and conformance
Each supplied Template states: the workflow; the expected Control roles and whether each is required; the configuration a Definition may vary; and whether a Definition may add roles. A Definition cannot carry its own workflow. A Release Definition conforms when Controls' supplied `judgeDefinitionConformance` answers PASS; FAIL or UNKNOWN does not authorize. Each Report holds the evidence named above, bound to the revision acted on. Controls reads the ledger and never records it; recording once is Hosting's planned service and does not prevent a duplicate effect. Separate authority does not prohibit reusable shared Controls: Controls are shared, authority and credentials are not. Conformance is semantic, not merely structural: a Control identifier alone does not show that a Control suits a required role, so a Definition names for each role the fact the Control judges and the evidence it reads, and conformance is judged on that, not on the identifier. No operational action and no residue class is implicitly authorized by a Template or a Definition.

## Cases (drafts, RED today)
- T2339: the Housekeeping definition defines operational residue generically (no branch, collector, tag or ruleset in the Actor semantics), places those as KAAL consumer examples, and reads UNKNOWN as never residue.
- T2340: it assigns residue judgement to Controls rather than the Actor, states it has no authority over release tags or published versions, and that the Guard pre-push hook is not this Actor.
- T2341: it separates identification from removal as distinct Jobs, pre-authorizes no residue class, and requires the removal Job to recheck eligibility against current evidence before acting. **A Case where an approved candidate gains an active reference after identification:** the removal Job leaves it in place, reports it, and removes only the candidates that are still eligible, even though the candidate is at the same revision as when it was approved.
Ids as assigned by Core (T2339 to T2341); provisional until the DO.

## Supplier and consumer
Content in Context by Consumer; Services and Standards from Supplier. The Actor supplies acceptable **standard Job Templates** (a template names its workflow, its expected Control Set and the configuration and variation it permits). **Release, as consumer, instantiates conforming Job Definitions**; several Definitions per Actor are allowed, and a consumer never redefines the supplier's service. The common Job model (Job Template, Job Definition, Job Run, Actor, Job Report) and the pure helpers are Controls' `job.md` and `job.mjs` (collector `kaal/controls/actor-job-contract`, not yet on main); this PLAN reads them from there and does not copy them. Detective judgement that an equivalent Run completed, prevention of a duplicate effect, and idempotent recording of a Report are three separate guarantees (Owner, 3 Dec); none of them stands for another.
## Not in this Change
A definition only. No DO, no Wiring, no workflow, no ruleset, permission or flag change, no activation, no publication, no use of the Publisher App key. No Controls or Hosting file is changed: the supplier-side Job Templates, strategies and library realization are Controls' own Change(s), coordinated with Controls (the supplier) and not drafted here. Technical realization (ledger format, recording mechanics) belongs to the CTO. The four PUSH PLANs are one family and are written to be read together; the purposes are proposed, not final, until the Owner reviews them.
