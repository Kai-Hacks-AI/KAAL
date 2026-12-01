# Assessment of existing terminology and semantics against the lifecycle

Read from `main` on 1 Dec: `stages.json` and the stage workflows and hooks (`engineering.yml`, `.githooks/new/pre-push.d/verify-stages-developing`), the ACT-stage workflows, the PR templates, the control timeline assessment (`/mnt/project-files/architecture/control-timeline/`), the project's thread rules and the Change records. Nothing was changed. Where I did not verify something, it says so.

## Needs the CPO (answered by the CPO on 1 Dec)

Both points below are decided: Developing and Learning are lifecycle domains, independent of the delivery stages, and one collector is one cycle with one Act. The text is kept as the question was put.

1. **"Developing" already names something else.** In `stages.json`, the rulesets and the hooks, `Developing` is the delivery stage before Integration: the local working branch, where `.githooks` run (`verify Stages (Developing)`). In the lifecycle, Developing is the domain of Plan, Do and Check of a Change. The two overlap in time but are not the same thing: PLAN, DO and CHECK PRs are opened from a working branch (stage Developing) and merged in Collecting, which `stages.json` counts as Integrating. The control timeline assessment already flagged the naming difference. Proposal: keep both terms, because renaming a stage touches rulesets and hooks, and let A106 say which is which, with the stage called "the Developing stage" and the domain "Developing". Kai asked that the Delivery terms be kept distinct enough; this is the same question for Developing.
2. **One ACT per cycle, but a collector carries several Changes.** Today one retro reflects every Change a collector carries (ACT is per collector, PDCA per Change; CTL29). The brief says a cycle has several PLAN and DO PRs and one ACT. Proposal: a cycle is a collector's development of its carried Changes, so RUBICON is crossed per collector. If a cycle is one Change, a collector with three Changes has three ACTs, which is not how ACT works today.

## Consistent (no action)

- One Validate, "point of no return", in the control timeline baseline is the second gate. The first gate is new there and is the PLAN's approval ("an approved PR is the go").
- "Amend is a PLAN": a Case changed during DO needs a narrow PLAN amendment first (case discipline), already drawn as a loop to PLAN.
- PLAN travels apart from DO (own PR, own Cases, red first), ACT closes the cycle and establishes no quality (Release I61).

## Inconsistencies

3. **The first gate has no verdict.** Plan validation is the review approval of the PLAN PR plus change/CTL13 and CTL14 (advisory); nothing records that the gate was passed. Same gap as the second gate (control timeline, finding 5).
4. **RUBICON is not a fact anywhere.** After ACT merges, a PLAN or DO PR into the collector is not caught (CTL30 limits only the ACT PR). RUBICON is a rule without a record.
5. **"verify" is overloaded.** The lifecycle reserves VERIFY for Check. Control names use "verify" for any verdict (verify Stages, Triggers, Sync, Act). Controls vocabulary is Controls' own and is kept; A106 only states that VERIFY in the lifecycle means the Check phase.
6. **"Baseline" has three meanings**: the Change record's `## Baseline` chapter (state before the Change), the ratchet's accepted baseline file (RIGID) and RUBICON's "Baseline Incorporates Change". The RUBICON reading is the Change record's, one level up: the solution's baseline after the cycle. No action; named so it is not confused with the ratchet's.
7. **Hotfix and WIRE do not follow the lifecycle** (control timeline sections 2 and 3). A hotfix carries PLAN and DO in one PR and has no ACT; a WIRE is not PDCA. See `control-alignment.md`.

## Duplication

Branch class is judged in three places (ruleset targets, `CLASSES` in `final-step.mjs`, CTL40 origin); CTL42 and CTL23 both judge changed paths against the delivery declaration. Both are carried from the control timeline assessment and are Release's to resolve.
