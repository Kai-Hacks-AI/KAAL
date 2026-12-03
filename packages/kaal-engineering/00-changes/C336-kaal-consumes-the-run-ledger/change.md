# C336 change

PLAN only. No library, no wiring, no Hosting mechanic, no flag, ruleset or workflow. The DO waits for Controls' C333 DO (`judgeRunLedger`, `formatReport`, `parseLedger`) and C303's `job.mjs` on main; the Cases below are content checks and do not need them.

## Baseline (verified 3 Dec)

- Controls' `job.mjs` (C303) is pure and judges no ledger. Controls' PLAN #3763 supplies the judgement and the one-Report-per-line format and leaves to the consumer: the Job Definitions with identity and revision, the Work and its revision, the parameters including the generation after a withdrawal, the policy (for example the permitted targets), the composition of verdicts into the authorization, where the Reports live and how they are read, and what a lost or unreadable ledger means.
- KAAL has no Job Definition content yet. Its AID Actors are Approve (C299, PLAN), Inspect (C301, PLAN) and Dispatch (Controls' library `decideDispatch`, with the RAISE workflow). The ledgers KAAL keeps today are ACT's evidence ledgers (`phase/lib/evidence.mjs`, `04-controls/CTL<n>/evidence.jsonl`), fixed in code and unrelated to Jobs.
- Hosting offers `update(dir, plan)`; a dedicated record-once service is only proposed (R: CTO). This PLAN assumes none.

## The design (what KAAL configures, as content)

1. **Job Definitions** in `engineering/14-operations/jobs/definitions.json` (`kaal-engineering/job-definitions@1`). The initial scope is one Definition per AID Actor (`approve`, `inspect`, `dispatch`); more per Actor are allowed. Each Definition references an Actor-supplied Job Template by `template: { id, revision, source }` (`source` is the Template file in the Actor's own library; it is set in the DO once the Actor supplies it), and sets only values inside what the Template permits.
2. **Semantic conformance to the referenced Template revision, not a naming convention.** The Template (Actor-supplied) names the roles its authorization needs. A Definition conforms when (a) `template.source` resolves to a Template whose `id` and `revision` equal the reference; (b) every role the Template requires is bound in the Definition's `roles` to exactly one configured Control and no role is left unbound or bound twice; (c) each binding carries evidence that the Control suits the role: the Control's record (`04-controls/CTL<n>/CTL<n>.md`) exists, its `type` (and `strategy` where the Template requires one) equals what the role requires, and the binding names a Case that exercises the Control for the role. An id that contains the Actor's name, the presence of `controls/CTL7` and a second value are not conformance.
3. **Ledger, aligned with C333 and Hosting:** each Definition declares `ledger: { dir, layout: "one-report-file-per-key" }` with `dir` under `engineering/14-operations/jobs/ledgers/<definition id>/`: one Report file per key, the layout of Hosting's proposed recording (C339). KAAL, as consumer, owns the location. Reports are read through Hosting. KAAL writes no judgement or format of its own: it imports the supplier's.
4. **Scope of the verdict:** `verdictScope: "reports-supplied"`. The judgement covers only the Reports it is given and says nothing about Reports not supplied. A lost or unreadable ledger is `onUnreadableLedger: unknown`: no authorization is given on it, and it is never read as an empty ledger.
5. **Three things stay apart, as in C333:** (a) detective judgement that an equivalent Run completed (Controls' ledger judgement, bound to the role that needs it); (b) preventive guarantees against duplicate execution or effects, which this Change neither supplies nor claims; (c) idempotent Report recording through Hosting (`record: { through: hosting, idempotent: true, status: proposed }`), which prevents neither.
6. **Consumer policy owns retry and duplicate effects:** each Definition's `policy` holds `targets`, `retry` (who may authorize a retry, and on what evidence) and `duplicateEffects` (the safeguards the consumer applies before and after a Run). Neither is a property of recording or of the verdict.
7. **Provider hardcodes nothing:** no KAAL policy enters Controls, and no ledger judgement, parser or formatter is defined in Engineering.

## Cases (permanent `.test.mjs` in this folder, planned RED until the DO; not executed by CI today, see C329 and C335)

- T2310: at least one Definition for each AID Actor, each with identity, revision, a Template reference (`id`, `revision`, `source`), the ledger declared as `one-report-file-per-key` under its own folder of the jobs ledgers, an equivalence naming the Work, the parameters and the generation, and a policy with `targets`, `retry` and `duplicateEffects`.
- T2311: every Definition scopes its verdict to the Reports supplied, reads an unreadable ledger as UNKNOWN, records idempotently through Hosting without claiming duplicate-execution prevention; and no file of Engineering defines `judgeRunLedger`, `parseLedger` or `formatReport`.
- T2312: every Definition conforms semantically to its Template: the Template at `source` has the referenced id and revision, every role it requires is bound to exactly one Control, each bound Control has a record whose type (and strategy where required) equals the role's requirement, and each binding names an existing Case; a Definition that only contains the Actor's name or lists CTL7 plus another value does not conform; and no Definition names another Actor's Definition.

## Not in this Change

The Actors' own PLANs (C299, C301) and strategy alignment, the Hosting record-once mechanic, any workflow or Wiring, PUSH configuration (Release), the Service Actor, and Controls' supplier functionality.
