# C212 ACT: retrospective (4L)

Written by the agent that carried the Change.

## Liked

- One declaration says what each of the three Apps may hold, and `checkAppRole` returns findings instead of throwing, so any consumer can ask without a try block.
- `enable-auto-merge` is its own ability and never sits beside `approve-pull-requests`, so the Approver and the Dispatcher stay separate in kind, not only in name.
- `enableAutoMerge` names the expected head commit and verifies number, method and who enabled it, so the fact it returns is attributed and cannot silently describe another revision.

## Learned

- Shipped docs must not name Changes. The first DO failed Hosting (Linux) because the requirement, architecture and operations text carried a Change id; a doc test forbids it. Word shipped text by what it states.
- A Case belongs to the PLAN. Cases added after review need a PLAN amendment merged before the DO, never a change in the DO.
- A branch is shared by amendments and DOs of one thread, so push one at a time and re-raise after each merge.
- GraphQL can answer status 200 with errors; the classifier now reads them (forbidden, not found, rate limited, other) so a refusal is not mistaken for success.

## Lacked

- Evidence from GitHub itself: whether the Dispatcher's installation may enable auto-merge with pull-requests write alone is read from documentation, not observed. A probe decides it and is an Owner decision.
- Any consumer that calls `enableAutoMerge` or `checkAppRole`. Nothing is active.

## Longed For

- Release adopting the Dispatcher ability through its own Change (C196 and successors), so the raise path stops enabling auto-merge under a raise grant.

## Follow-ups

- OPEN authority gap: `raisePullRequest` still enables auto-merge under a raise grant. Closure is Release's adoption plus a later Hosting Change that removes the step or requires `enable-auto-merge`. The CPO approved C212 without closing it or authorizing activation.
- Probe of the Dispatcher's rights and any widening to contents write are separate Owner decisions.
- No WIRE, key, installation, workflow activation, ruleset or publication is authorized by this Change.
