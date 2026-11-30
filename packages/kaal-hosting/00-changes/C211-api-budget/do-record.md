# C211 DO record

The DO on the merged PLAN (#3107): `scripts/github/call-counter.ts` (the counter of one authority, the counted fetch, the measures and the budget fact), the export, the drafts `call-counter.red-draft.txt` delivered as T367 to T371 in `04-test/package-check/call-counter.test.mjs`, the ids in `04-test/package-check/testing.md`, the element texts (F116, A53), and the README and operations entries.

- The drafts were red on `main` (none of the four functions existed) and green on this implementation before the PLAN was approved; the DO is that implementation placed on the collector. No Case changed: the delivered file differs from the drafts only in its header comment.
- The CPO's hold on the PLAN (authority identity, freshness) is in the PLAN and its Cases T368, T369 and T371; nothing here goes beyond them.
- Mutants of the implementation were killed by the Cases: a repository or branch kept in an operation, zero shown for a measure not made, a stale figure kept after its reset, a figure with no reset time taken as current, a spent budget with some left, a bucket name not screened, a lost connection not counted, the body of an answer consumed, and the buckets of two authorities shared.

Not done: no enforcement, wait, retry or reserve; no adapter, workflow, secret, App or ruleset changed; Controls' use of the measures (controls/C180) is its own Change; the live figures of KAAL's own installation (`GET /rate_limit`, recorded once) are a named follow-up; no WIRE, no publication.
