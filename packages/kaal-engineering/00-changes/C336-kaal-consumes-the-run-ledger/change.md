# C336 change

PLAN only. No library, no wiring, no Hosting mechanic, no flag, ruleset or workflow. The DO waits for Controls' C333 DO (`judgeRunLedger`, `formatReport`, `parseLedger`) and C303's `job.mjs` on main; the Cases below are content checks and do not need them.

## Baseline (verified 3 Dec)

- Controls' `job.mjs` (C303) is pure and judges no ledger. Controls' PLAN #3763 supplies the judgement and the one-Report-per-line format and leaves to the consumer: the Job Definitions with identity and revision, the Work and its revision, the parameters including the generation after a withdrawal, the policy (for example the permitted targets), the composition of verdicts into the authorization, where the Reports live and how they are read, and what a lost or unreadable ledger means.
- KAAL has no Job Definition content yet. Its AID Actors are Approve (C299, PLAN), Inspect (C301, PLAN) and Dispatch (Controls' library `decideDispatch`, with the RAISE workflow). The ledgers KAAL keeps today are ACT's evidence ledgers (`phase/lib/evidence.mjs`, `04-controls/CTL<n>/evidence.jsonl`), fixed in code and unrelated to Jobs.
- Hosting offers `update(dir, plan)`; a dedicated record-once service is only proposed (R: CTO). This PLAN assumes none.

## The design (what KAAL configures, as content)

1. **Job Definitions** in `engineering/14-operations/jobs/definitions.json` (`kaal-engineering/job-definitions@1`), each conforming to a standard Job Template that its Actor supplies (the Template defines the permitted configuration and variation; KAAL's Definition only sets values inside it). The initial scope is one Definition per AID Actor (`approve`, `inspect`, `dispatch`); that is a starting scope, not a cardinality limit, and an Actor may later have several Definitions. Each has `template` (the Actor's Template id and revision), `id`, `revision`, `actor`, the `ledger` path under `engineering/14-operations/jobs/ledgers/`, the `equivalence` (the Work and its revision, the parameters, and the `generation` that a withdrawal advances), the `policy` (`targets`), the `authorization` composition and the `record` declaration. Identity and revision of each are provisional until the Actor's own PLAN fixes them; the Definitions stay separate with their own purpose and authorization.
2. **Ledger location and reading:** the Reports of a Definition live in its `ledger` file, one Report per line in the supplier's format, read through Hosting. KAAL writes no judgement or format of its own: it imports the supplier's.
3. **Authorization composition:** for each Definition the verdicts that compose the authorization are named by Control id, including Controls' ledger judgement (the equivalent Run completed). No Actor lists another Actor's Definition.
4. **Lost or unreadable ledger:** every Definition says `onUnreadableLedger: unknown`: no authorization is given on it, and it is never read as an empty ledger.
5. **Three things stay apart, as in C333:** (a) detective judgement that an equivalent Run completed (supplied by Controls, `controls/CTL7`, named in each Definition's authorization); (b) preventive guarantees against duplicate execution or effects, which this Change neither supplies nor claims (the mechanism is left to the CTO and the Actor); (c) idempotent Report recording, which alone prevents neither.  **Idempotent Report recording is not duplicate-execution prevention.** The Definition declares `record: { through: hosting, idempotent: true, status: proposed }`: recording the same Report twice leaves one Report (Hosting mechanic, whose PLAN the Owner has authorized; no DO). Preventing a duplicate Run or its effects is a different concern: it rests on judging the ledger before a Run (Controls' ledger judgement, C333) and on the Actor, and a Definition never claims recording prevents it (`record.preventsDuplicateExecution` is absent or false). Wiring is Guard's and the consumer's, not this PLAN's.
6. **Provider hardcodes nothing:** no KAAL policy enters Controls, and no ledger judgement, parser or formatter is defined in Engineering.

## Cases (permanent `.test.mjs` in this folder, planned RED until the DO; not executed by CI today, see C329 and C335)

- T2310: `definitions.json` exists with at least one Definition for each AID Actor (initial scope one each; more are permitted), each naming the Actor's Template, with identity, revision, a ledger path under `engineering/14-operations/jobs/ledgers/`, an equivalence that names the Work, the parameters and the generation, and a policy with a targets list.
- T2311: every Definition says `onUnreadableLedger: unknown` and declares idempotent recording through Hosting without claiming it prevents duplicate execution; and no file of Engineering or Controls-external code defines `judgeRunLedger`, `parseLedger` or `formatReport`.
- T2312: every authorization composition names Controls' ledger judgement and its own verdict sources, and none names another Actor's Definition.

## Not in this Change

The Actors' own PLANs (C299, C301) and strategy alignment, the Hosting record-once mechanic, any workflow or Wiring, PUSH configuration (Release), the Service Actor, and Controls' supplier functionality.
