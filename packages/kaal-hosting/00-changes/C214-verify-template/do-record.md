# C214 DO record

The DO on the merged PLAN (#3232, approved with the ratchet and stacking amendment and the nothing-paired correction): `scripts/github/verify-template.ts` (`verifyTemplate`, `TemplateFinding`, `TemplateVerdict`), their exports and `templateName` in `index.ts`, the drafts `verify-template.red.mjs` delivered as T1849 to T1858 in `04-test/package-check/verify-template.test.mjs`, the ids in `04-test/package-check/testing.md`, the element texts (I26, F118 to F122, A55), the README and operations entries, and the record `14-operations/controls/CTL43-verify-template/CTL43.md` (a designed preventive ratchet declaration).

- The drafts were red on `main` (no `verifyTemplate`, no record) and green on this implementation before the PLAN was approved; the DO is that implementation placed on the collector. No Case changed: the delivered file differs from the drafts only in its header comment and the import path of the fixtures.
- Mutants of the implementation were killed by the Cases: a trimmed comparison, a vacuous pass, an unsorted answer, a changed input, a pass on an unpaired item, a name that moves with the content, a wrong kind, a baseline that changes the answer, and unpaired items dropped when nothing is paired.
- No baseline file is written, no flag entry, no workflow and no station: the census and baseline are Hosting's adopting Change, after Controls' forced census (C185) is on `main`.

Not done: no adapter, no flag, no WIRE, no ruleset, no activation, no flip, no publication.
