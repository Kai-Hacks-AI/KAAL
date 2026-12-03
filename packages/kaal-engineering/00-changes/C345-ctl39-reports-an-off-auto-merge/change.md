# C345 change

PLAN only. No DO, no Wiring (the workflow trigger change is a Wiring and needs its own authorization), no new Control, no ruleset or flag, no activation. Ids: engineering/C345 and T2342–T2344 (Core); F282 and G177 are Engineering's own.

## Assessment: does extending CTL39 satisfy the requirement? Yes (verified on main, 3 Dec)

- The judgement already exists. `autoMerge` in `engineering/github/lineage.ts` returns a failing verdict "Auto-merge is disabled for this pull request into <base>. Enable auto-merge with <method> before integration" when auto-merge is off, and a failing verdict when it is on with the wrong method. Through the controls adapter (`judge-auto-merge.mjs`, release/CTL39) that is REPORT in detective mode. The facts are read when the run judges, never from the event (release/D12).
- Events already cover disabling. `branching-plain.yml` triggers on `opened, synchronize, reopened, edited, auto_merge_enabled, auto_merge_disabled`. A disable after creation therefore already starts the run. One event is missing: `ready_for_review` (a draft cannot have auto-merge armed, so a PR that leaves draft is evaluated for the first time then).
- The gap is one decision: the CLI of `judge-auto-merge.mjs` says `applies: enabled ? true : 'auto-merge is off, nothing to judge until it is enabled'`. For an off auto-merge, which is exactly the case the Owner wants reported, the Control answers NOT-APPLICABLE and judges nothing. The old workflow did the same. That makes the miss invisible, at creation and after a disable alike.
- Unexpected GREEN (Owner's table): that `autoMerge` already judges the disabled case is an existing implementation not formalized for this purpose. It is why no new Case is planned RED on the rule itself and why no new Control is introduced.
- A new Control would duplicate CTL39's fact reading, adapter use, Guard/CI wiring and stations; so it is not proposed.

## The design (the extension)

1. **CTL39 judges an off auto-merge:** the CLI's `applies` no longer treats an off auto-merge as nothing to judge. An open, non-draft pull request into a lineage with auto-merge off, never armed or disabled after creation, is REPORT (UNKNOWN when the fact cannot be read). A draft, a closed or a merged pull request is not applicable.
2. **Event coverage:** the Branching-plain workflow triggers also on `ready_for_review`. This is a Wiring change of `.github/workflows/branching-plain.yml`; it is not authorized and not done here. The Case pins the target state; the DO that changes the trigger needs its own authorization.
3. **Boundary in the record:** CTL39's record states that arming stays with the Actor that raises the pull request (Dispatch or the thread), that the Control only detects, and that it is distinct from merge readiness (which approval, checks and queue judge).
4. **It arms nothing.** No call that enables auto-merge enters the judge.
5. **Ownership (CPO decision on the review):** CTL39 is a delivery Control and Engineering owns its DO, since it configures delivery Controls for KAAL, the judge lives in this repository's delivery chain, and the change is one skip in the CLI plus record wording (the rule `autoMerge` in `lineage.ts` stays unchanged). Release may take it instead if it shows a reason. This PLAN edits neither file.

## Cases (permanent `.test.mjs` in this folder, planned RED until the DO; not executed by CI today, see C329)

- T2342: behavioural, at CTL39's normal entry point (`node judge-auto-merge.mjs --head <sha> --base-ref <name>` with the job's facts in the environment, run in a scratch Git repository): an armed pull request is PASS; one whose auto-merge is off or was disabled is REPORT, never "nothing to judge"; a draft (`KAAL_DRAFT=true`) does not apply; a state that cannot be read (no default branch supplied) is UNKNOWN, never a pass.
- T2343 (acceptance Case of the separately authorized Wiring, not of the DO): `branching-plain.yml` triggers on `opened, synchronize, reopened, edited, auto_merge_enabled, auto_merge_disabled` and `ready_for_review`. It stays planned RED until that Wiring is authorized.
- T2344: the CTL39 record states that an auto-merge that is off or later disabled is reported, that arming stays with the Actor, and that the Control is distinct from merge readiness; and `judge-auto-merge.mjs` contains no call that arms auto-merge.

## Not in this Change

Arming itself, any change to `lineage.ts`, merge readiness, rulesets or required checks, Wiring and activation, and a new Control.
