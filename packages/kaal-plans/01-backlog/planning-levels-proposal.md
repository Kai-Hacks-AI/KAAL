# Proposal: one planning form at three levels (PLANS+CHANGES, PLANS+RELEASES, PLANS+ROADMAPS)

Temporary, for discussion with the Owner and CPO. Not for merge. Nothing here commissions implementation or changes a package's responsibility.

## Starting point

PLANS owns the form of a plan: Gap, Block, Case, and the readiness verdict. Today the form is used at two levels, and a third is being tried on the temporary Release PR.

| Level | Plan | Today | Question it answers |
| --- | --- | --- | --- |
| 1 Change | PLANS+CHANGES | `02-changes/CHGn`, gaps and blocks, change Cases, DO starts when ready | May this Change start? |
| 2 Release | PLANS+RELEASES | BOOTS CHG9, PLANS CHG4: thirteen to seventeen blocks, each read from an Observer report | Is this package's release ready, and where do we stand? |
| 3 Roadmap | PLANS+ROADMAPS | the temporary Release PR (prose, hand kept) | In which order do packages release, what blocks what, what does the Owner still decide? |

## Three capabilities, one artifact (Owner/CPO clarification)

The levels are not only aggregation levels. They are distinct capabilities with distinct Skills, composed with the common PLANS artifact. PLANS supplies the artifact; each Skill expresses its own domain responsibility.

| Capability | Owns | Negotiates |
| --- | --- | --- |
| CHANGES | the scope and delivery of an individual Change | with RELEASES, about what the Change delivers and when it is ready |
| RELEASES | and defends the scope of a finite, versioned Release in a consumer | downwards with the Changes it needs, upwards with the package roadmap |
| ROADMAPS | the allocation and reallocation of backlog items and Changes across successive Releases within a package; at portfolio level it aligns package roadmaps and negotiates cross-package dependencies and priorities | with the Releases of each package, and across packages |

A roadmap is evolving. It is not closed because a selected set of Releases is completed; allocation continues across successive Releases.

Left open on purpose: when allocation becomes a commitment, and the mechanics of negotiation (who proposes, who may refuse, how a refusal is recorded). The form below does not decide them.

What this means for the rest of this proposal: "level" is shorthand. Where it says a level observes another's verdict, it is the capability that owns that artifact that does so. Each Skill carries only its own domain rules; the shared rules (needs, `verifies`, Observer evidence, UNKNOWN is open) stay in PLANS and are never restated by a Skill.

## What is common (the form, owned by PLANS)

1. **Needs, not solutions.** A block states a need with a role. No status, no owner, no solution.
2. **One relationship carries verification:** a Case `verifies` a guid. Status is derived from a Case, never written down.
3. **Evidence is an Observer report.** A Case reads it and nothing else. Missing, incomplete or failed evidence is UNKNOWN, never GREEN.
4. **UNKNOWN is open.** Only GREEN meets a need.
5. **Pointing, not copying.** A plan refers to another plan's Case by guid. It never repeats the need or the evidence.
6. **A plan closes through an ACT** when all its blocks are met.

## What differs by level

| | Change | Release | Roadmap |
| --- | --- | --- | --- |
| Subject | a delta current to intended | one package's next version | all packages together |
| Gap | yes, the delta | no (the target is the release) | no |
| Block | a prerequisite of the DO | a product need or one delivery step | one package's release readiness, or a cross-package dependency |
| Evidence bound to | the Change's own Cases | source revision and artifact digest | the packages' release plans |
| Done means | ACT | all blocks GREEN for this release | every selected package released and confirmed |
| Owner of the plan | the capability | the capability | the roadmap semantics belong to ROADMAPS; the application to KAAL belongs to Engineering as consumer |

## How the levels relate without duplication

- A **Release block may be met by a Change**: its Case observes that the Change is on main (for example PLANS CHG4 BLK14 observes the Case of C1). The Change plan stays the source for what the Change needs.
- A **Roadmap block points at a package's release plan**: its need is "package X release plan is met" and its Case reads the Observer report of that package's release Cases. It copies none of the package's blocks.
- Shared gates (Ship and Confirm, tag creation, CI evidence, the publish go) are blocks of the owning capability and are referenced by every release plan, never restated.
- Dependencies between packages are Roadmap blocks of the form "package A release GREEN before package B", read from A's report.
- Findings stay with the owner of the step, at the level where they arise.

## Folder order (Owner comment, for discussion only)

Reserve `02` for releases and move `02-changes` to `03-changes`: `00-strategy`, `01-backlog`, `02-releases`, `03-changes`. Releases and Changes stay distinct contexts that both use the PLANS artifact. Where roadmaps live is open (question 2); they span packages, so a package folder may not be their home. No rename or migration is authorized or proposed here. Effects to weigh before any decision: the layout in kaal-engineering, PACKAGES Pick (conformance of layout), every `02-changes` reference in plans, Cases and scripts (`kaal-plans ready` derives the package root from the change path), and open Changes that would switch folders when next touched.

## Ownership and place of roadmaps (Owner comment, design direction)

- Cross-package roadmap artifacts live provisionally under `engineering/roadmaps/` (unnumbered), since Engineering is a consumer of the packages. This resolves open question 2 provisionally and 1 in part.
- A ROADMAPS capability owns the generic roadmap semantics and its Skill, composed with the PLANS artifact (the form PLANS owns). Engineering owns applying them to KAAL's own portfolio.
- Product priorities stay with the Owner/CPO, technical design with the CTO. A roadmap records their decisions as Owner blocks; it does not make them.
- The package-level target stays `00-strategy`, `01-backlog`, `02-releases`, `03-changes`.
- No migration or WIRE. Promoting has moved its Release page (#4152) to `engineering/roadmaps/`; that page is the first practical roadmap and the test of this proposal.

## Proposed semantics

1. One form, three capabilities. The word PLAN means the same in each; the capability decides the domain.
2. The scope decides the subject and what binds the evidence. The rules of the form do not change.
3. A level never contains another's blocks. It only observes the other's verdict.
4. Owner decisions are blocks with role Owner, so "what still needs the Owner" is derived, not kept in prose.

## What the temporary Release PR teaches

- Hand-kept status in prose drifts; the BOOTS pattern replaces it with derived status. The roadmap view should be derived the same way, from the packages' release plans.
- The roadmap needs its own subject (a release set), not a package. Open question below.
- Order and dependency are the new element at level 3; nothing at levels 1 and 2 expresses them.

## Open questions for the Owner and CPO

1. Who owns a Roadmap plan: settled in part (ROADMAPS owns semantics and Skill, Engineering owns the KAAL application); is ROADMAPS a new package or part of PLANS?
2. `engineering/roadmaps/` is provisional: is that its home once ROADMAPS exists?
3. Does `kaal-plans ready` read all three levels, or only Change plans, with release levels read through `kaal-tests verify`?
4. Is "release set" (which packages are in this release) a block, or an input to the plan?

## Not proposed

No change to PACKAGES, BOOTS, TESTS or CONTROLS, no new command, no script, no WIRE, no publication.
