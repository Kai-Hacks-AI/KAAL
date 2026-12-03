# C333 change

## Reason

Owner (3 Dec, CPO handover 10, sections 0.3 and 1.3.1, direction on #3706): Content in Context by Consumer; Services and Standards from Supplier. The consumer owns contextual content, configuration, policy, authorization and operational state; the supplier provides reusable functionality, contracts, formats, standards and services. Owning operational state does not mean reinventing reusable storage functionality. Kai approved the split and two PLANs: this one (Controls: generic ledger judgement and reusable supplier services) and Engineering's KAAL consumer configuration. Release owns the PUSH consumer configuration. Observed evidence (six uncoached agents, 3 Dec): 6 of 6 reinvented the "equivalent Run completed" check, 6 of 6 invented their own ledger shape, 2 of 6 imported `job.mjs`.

## PLAN

1. I81 (the supplier judges, the consumer owns the ledger), F305 (one supplied judgement, `judgeRunLedger`), F306 (one supplied format, `formatReport` and `parseLedger`, and the consumer guide `references/ledger.md`), A247 (who supplies and who owns, with its relations record), CTL7 (the detective control, declared `designed`).
2. Cases: T2309 (A247 states the split; GREEN with the PLAN), T2293 (the verdicts), T2294 (the module is a supplier: one import, no environment, no consumer or policy named, no recording), T2295 (parsing, with UNKNOWN for a bad line), T2296 (formatting and the round trip), T2297 (the guide and its pointer from `adapter.md`), T2298 (one judgement for every Actor strategy), T2299 (CTL7 is a valid detective declaration, `designed`; GREEN with the PLAN). T2293 to T2298 are RED now and listed in `planned-red.json`. CTL7 has no Case that claims it `tested` (T1730 would then demand more of its record); its proof is the Cases of F305.
3. Proof before the PLAN: against this branch the six fail by assertion ("ledger.mjs is absent", "references/ledger.md is absent"). Against scratch `ledger.mjs`, `ledger.md` and an `adapter.md` pointer (not committed, with the `job.mjs` of C303 beside it) all 154 Cases pass, and each of 19 mutations is caught: invalid Run accepted, an unreliable ledger read as reliable, an incomplete Report counted, equivalence by Run identity or by Work only, FAIL without its Report, an empty ledger not PASS, a Report not validated or not on one line, parsing that skips a bad line, accepts a non-report or non-text, does not ignore blank lines, drops or adds a Report, an added import, a policy read, a recording function, and a Definition ignored.

## Decisions carried

- The state helper of C303's open question: the consumer reads its Reports (through Hosting); the supplier gives only the pure judgement and the format. No storage service is built here.
- Three things stay apart (CPO, #3763): detective judgement of equivalent completed Work, supplied here; preventive execution or effect guarantees, not supplied or claimed here, mechanism left to the CTO; and idempotent Report recording, which does not by itself prevent duplicate execution or effects. None guarantees another.
- Services means reusable functionality of any kind, online or offline. The responsibilities of the Service Actor (provisioning, maintenance, decommissioning) are not decided here.

- Standard Job Templates confirmed (CPO, 3 Dec): the Actor supplies acceptable standard Templates, consumers instantiate conforming Definitions (several per Actor) and do not redefine the supplier's service. The ledger judgement is consumed by a conforming Definition; the Template contract is controls/C340 (#3775).

## Decided and open

1. Decided (CTO, 3 Dec): one JSON line per Report stays the Report's on-disk format, and `parseLedger` and `formatReport` are Controls' contract. Recording mechanics belong to Hosting's planned `recordOnce`: one file per idempotency key, each file one Report line. The ledger is the set of Reports of a Job Definition, read through `parseLedger`. There is no append store. Controls reads and never records.
2. Open: the technical realization of `recordOnce` and of any preventive execution or effect guarantee is the CTO's; this PLAN builds and assumes neither.
3. The DO needs `lib/job.mjs` of C303 on main (the library builds on it). The PLAN itself does not; its Cases are RED either way until the DO.

## Not here

No library, Skill guide, `adapter.md` change, Hosting mechanic, Service Actor definition, strategy alignment (Approve, Inspect, Dispatch), KAAL consumer configuration (Engineering) or PUSH configuration (Release); no SKILL.md or outside-in Skill change; no flag, ruleset, permission, WIRE or promotion.
