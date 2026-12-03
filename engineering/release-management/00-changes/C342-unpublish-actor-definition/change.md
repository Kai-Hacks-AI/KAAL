# release/C342 PLAN: PUSH Actor Unpublish: definition

## Reason
Handover 11, 1.3.3.2. This defines **Unpublish**. Proposed purpose, not final: *withdraw availability*. Retrieved first, defined second.

## What exists (verified) and what does not
- `references/npm.md` (Release Skill) step "Recover": `npm deprecate <package>@<version> "<message>"` marks a version as not to be used, then a fixed version is released; the same file says a published version cannot be unpublished in practice and that unpublishing is possible only under the registry's narrow rules.
- The C255 design makes release tags immutable: a ruleset forbids tag update and deletion with an **empty bypass list**, so no actor, the Publisher App included, can remove or move a tag. Removing one is a ruleset change by the Owner, by hand, one at a time.
- C313's gate order ends at stable; nothing in the repository defines withdrawal after publication. No Skill, script, library or Template exists.
- Outside the registry, withdrawing availability also applies to anything KAAL offers (a Skill, a script, a released document), not only packages.

## Definition (proposed)
**Generic Actor semantics (not npmjs-specific):**
- **Purpose:** withdraw the availability of something previously made available, so that its consumers are no longer led to obtain or rely on it, in the least destructive form that achieves the intended withdrawal.
- **Intended outcome distinguishes it, not the operation.** The same operation (for example moving a channel pointer) is Unpublish when its intended outcome is that the thing is no longer offered, and Service when its intended outcome is to restore or keep intended operation. The Job's stated intent, approved by the Owner, decides which Actor performs it.
- **Forms, generic, least to most destructive (the Owner chooses the form per Work):** (1) *mark* it as not to be relied on (a notice, a deprecation); (2) *de-list* it from default discovery or the channel consumers follow; (3) *remove* it from the offering where the platform allows; (4) *revoke* the means of obtaining it. A mark alone **does not establish withdrawal**: it is evidence of intent, not of the outcome.
- **Withdrawal evidence:** a Report holds (a) the Owner's approval stating the intent to withdraw, naming Work, form and reason, and (b) the observed state afterwards showing it is no longer offered by default (read back, not assumed). Only (a) and (b) together are "withdrawn"; (a) with a mark only is "marked, not withdrawn"; anything unread is UNKNOWN.
- **Authority boundary:** Unpublish is **Owner-gated and never held by Publish**: separate authority and credential, separate Job Definitions. Separate authority does not prohibit reusable shared Controls: "the target is observed as offered", "the approval names this target" and the ledger Control may be the same Controls Publish and Unpublish both use; what is not shared is the authority, the credential and the Definition.
- **Selection:** a thing offered, named by the Owner with a reason. **Exclusions:** anything never offered (Housekeeping); a mass withdrawal in one Run; anything others depend on without the Owner seeing that fact.
- **Standard Job Templates:** `unpublish-mark-or-delist` and `unpublish-remove-or-revoke`; the second is the narrow case with the stricter Control set. Different forms of the same workflow are parameters, not Templates.
- **Expected Control roles, atomic:** the target is observed as offered (required); the Owner's approval names this target, form and intent (required); the form is permitted at the time (required); dependents known (required for remove or revoke); no equivalent Run completed. A Definition may add roles.

**npmjs, the consumer context (Release's Definitions, not Actor semantics):** form (1) is `npm deprecate <package>@<version> "<message>"` (Release Skill `references/npm.md`, "Recover"); form (2) is moving the dist-tag off the version; form (3) is registry unpublish, allowed only under the registry's narrow rules and in practice irreversible; the GitHub release tag is immutable under the C255 rulesets (update and delete refused, empty bypass list), so removing a tag is a ruleset change by the Owner, by hand, not an Actor action. Deprecation is therefore mark-only here and needs the read-back (b) to count as withdrawal.

**Document location (proposed):** `packages/kaal-release/skills/kaal-release/references/push/unpublish.md`.

## Open for review
Whether a "revoke" form is ever an Actor action in any consumer context.

## Template shape (Controls C340, #3775) and conformance
Each supplied Template states: the workflow; the expected Control roles and whether each is required; the configuration a Definition may vary; and whether a Definition may add roles. A Definition cannot carry its own workflow. A Release Definition conforms when Controls' supplied `judgeDefinitionConformance` answers PASS; FAIL or UNKNOWN does not authorize. Each Report holds the evidence named above, bound to the revision acted on. Controls reads the ledger and never records it; recording once is Hosting's planned service and does not prevent a duplicate effect. Separate authority does not prohibit reusable shared Controls: Controls are shared, authority and credentials are not. Conformance is semantic, not merely structural: a Control identifier alone does not show that a Control suits a required role, so a Definition names for each role the fact the Control judges and the evidence it reads, and conformance is judged on that, not on the identifier. No operational action and no residue class is implicitly authorized by a Template or a Definition.

## Cases (drafts, RED today)
- T2333: the Unpublish definition states its generic purpose and forms without naming a registry, treats a mark alone as not withdrawn, and requires both the Owner's stated intent and the observed outcome for "withdrawn".
- T2334: the definition separates Unpublish from Service by intended outcome, shares no authority or credential with Publish, and states that reusable Controls may be shared.
- T2335: every Control reads an unread state or a missing approval as UNKNOWN, UNKNOWN never authorizes, and npmjs appears only in the consumer context section.
Ids as assigned by Core (T2333 to T2335); provisional until the DO.

## Supplier and consumer
Content in Context by Consumer; Services and Standards from Supplier. The Actor supplies acceptable **standard Job Templates** (a template names its workflow, its expected Control Set and the configuration and variation it permits). **Release, as consumer, instantiates conforming Job Definitions**; several Definitions per Actor are allowed, and a consumer never redefines the supplier's service. The common Job model (Job Template, Job Definition, Job Run, Actor, Job Report) and the pure helpers are Controls' `job.md` and `job.mjs` (collector `kaal/controls/actor-job-contract`, not yet on main); this PLAN reads them from there and does not copy them. Detective judgement that an equivalent Run completed, prevention of a duplicate effect, and idempotent recording of a Report are three separate guarantees (Owner, 3 Dec); none of them stands for another.
## Not in this Change
A definition only. No DO, no Wiring, no workflow, no ruleset, permission or flag change, no activation, no publication, no use of the Publisher App key. No Controls or Hosting file is changed: the supplier-side Job Templates, strategies and library realization are Controls' own Change(s), coordinated with Controls (the supplier) and not drafted here. Technical realization (ledger format, recording mechanics) belongs to the CTO. The four PUSH PLANs are one family and are written to be read together; the purposes are proposed, not final, until the Owner reviews them.
