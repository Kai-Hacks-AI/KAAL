# Strategy

PACKAGES gives package owners a repeatable way to deliver a capability and to establish that the consumer received the exact artifact approved for delivery (see [intent](../10-intent/intent.md)).

- Four verbs only: Pick, Pack, Ship, Confirm. Identity checks belong to Confirm.
- A package's content is verified by Cases that sit beside their targets. A Case sets up only what its target needs, and one end-to-end Case proves an independent install.
- PACKAGES stays private for now: main only, no npmjs publication of PACKAGES itself. Every package path ends in an eval step by an evaluator the Owner chooses.
- TypeScript is the language of the source and of the Cases.
- Nothing PACKAGES owns may block or slow the release candidates of HOSTS, SHARES or GUIDES.
