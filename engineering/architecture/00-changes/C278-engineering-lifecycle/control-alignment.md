# Control alignment across the lifecycle

Analysis only: no control, workflow, ruleset, flag or Dispatcher is changed or proposed for implementation. It remaps the control timeline assessment (`/mnt/project-files/architecture/control-timeline/control-timeline.md`, read from `main` on 1 Dec) onto the lifecycle of C278; control ids, statuses and owners are taken from there and were not re-verified against live rulesets. Status letters: R required by a ruleset source, O runs but is not required, A advisory, D designed, P proposed, G gap.

**Governing** controls judge the lifecycle: the phase of the work and its quality. **Mechanism** controls implement a technical rule the lifecycle relies on (lineage, queue, triggers, dependencies). The diagram carries neither.

## 1. Collector (Developing, then Learning, then Promotion)

| Lifecycle segment | Governing controls | Mechanism controls | Gaps |
| --- | --- | --- | --- |
| Planning and plan validation (gate 1) | change/CTL13 verify Entry (A, every claim has a red Case), change/CTL14 verify Red Added (A); release/CTL10 approve Integration (the go) | CTL1 verify Stages, CTL37/38/39 branching | no verdict that gate 1 was passed (G); phase from changed paths, engineering/C64 and C65 (P), is the missing precondition |
| Implementation and verification (Do, Check) | change/CTL12 verify Planned Red (A, a DO only removes red); CI lanes and observe Cases (O) | the lanes themselves | CHECK is not required by the collecting ruleset source (G) |
| Amendment and correction (loops) | none judge Refine or Correct, which are iterations of a PR; Amend is the case discipline rule (a Case changed during DO needs a narrow PLAN amendment first) | CTL37/38/39 keep the branch fresh | Amend has no control (G) |
| Final validation, crossing RUBICON (gate 2) | release/CTL24 hold Act (A) and CTL29 demand Act, "finished" half (A), both misplaced on the ACT PR; CTL33 isolate Changes (feeder) | none | the crossing is not recorded; nothing stops a PLAN or DO PR after it (G) |
| ACT and learning | CTL30 limit Act, CTL31 verify Act, CTL29 "reflected once" half (all A) | none | not declared in `stages.json`, not required by a ruleset |
| Entry into Promotion | classify Dispatch (envelope, X, standing in for the readiness verdict); C265 and C266 (P) | CTL40 origin, CTL41 head evidence, CTL20 gate Triggers, CTL5 gate Vulnerabilities, CTL32 queue Promotion (R or O); CTL22 verify History (D) | no content verdict at rest (G) |

## 2. Hotfix

A Defect with a red Case; one HOTFIX PR carries PLAN and DO together; no ACT or retro found (not verified).

| Lifecycle segment | Governing controls | Gaps |
| --- | --- | --- |
| Plan validation | change/CTL13 (runs on a hotfix: unverified) | nothing judges that the named Defect exists with a RED Case; Urgency and Approach judged by nobody |
| Do and Check | change/CTL14, CTL12 (unverified), CI lanes (O) | the red-to-green move of the Case is judged by no control |
| Final validation | CTL10, one approval | no verdict at rest; RUBICON is the merge into `hotfix/*` |
| ACT and learning | none | no Learning for a hotfix: whether it needs one is a question for the CPO |
| Entry into Promotion | Dispatcher reads the `Defect` chapter (X); mechanism: CTL7, 8, 9, 38, 40, 41, 20, 5, 32 | no content verdict |

## 3. WIRE

Not PDCA: it develops nothing, its quality is "installed equals source".

| Lifecycle segment | Governing controls | Gaps |
| --- | --- | --- |
| Plan validation | the source Change already on main and the Owner's own go (rules) | no control |
| Do and Check | the byte judge `wiring/wire-judge.mjs`, referenced by tests only | not run by any workflow |
| Final validation | CTL10 and the Owner's go | the go is a rule |
| ACT and learning | none; the proof is DRIFT, engineering/C66 (P) | PROVE is proposed only |
| Entry into Promotion | the Dispatcher reads Source, Target, Verification chapters (X); mechanism: CTL42 `.github` alone, CTL23, CTL40, 41, 20, 5, 32 | no content verdict |

## 4. What follows

- Gates 1 and 2 are not facts anywhere. Making each a verdict a judge reads at rest is what would make RUBICON a fact; that is Release's and Controls' to plan, not decided here.
- The three entry paths meet at one Promotion with the same mechanism controls; they differ only in how readiness is established, as in the control timeline assessment.
- Open for the CPO: whether a hotfix has a Learning domain, and whether a WIRE is in the lifecycle at all (assessment.md items 1, 2 and 7).
