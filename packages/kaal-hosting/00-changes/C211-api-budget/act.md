# C211 ACT: retrospective (4L)

Written by the agent that carried the Change.

## Liked

- Measurement only: the counter records and returns answers and errors untouched, so adding it to a fetch can never change what a caller sees. A lost connection is counted too.
- One counter per authority, named in plain lower case, so one App's calls are never read as another's.
- A figure is current only while its reset time is known and in the future. Without that, `spentBudget` says nothing, so a stale figure is never taken for a live one, and a missing measure stays unknown, never zero.
- `operationOf` strips owner, repo, numbers, commit ids and branch names, so measures carry no project detail and the set of names stays small.

## Learned

- A bucket name that fits a plain-word pattern can still be a token. Buckets now come from a closed documented list, else `unknown`.
- The CPO's holds (authority identity, freshness) each became Cases in a PLAN amendment before the DO; a Case belongs to the PLAN, not the DO.
- Shipped docs must not name Changes; a doc test forbids it.
- Stale untracked files from another branch leaked into a build and produced type errors; clean the worktree before building.
- Shared branch: push one PLAN, SYNC, DO or ACT at a time.

## Lacked

- Live evidence: `GET /rate_limit` for KAAL's own installations, to compare the counter's figures with what GitHub reports.
- Any consumer. Nothing calls `createCallCounter`, `countedFetch`, `callMeasurements` or `spentBudget` yet.

## Longed For

- Controls reading `callMeasurements` as supplier facts for measured reporting, and judging them.
- Consumers wrapping their fetch once, so budget figures exist per authority.

## Follow-ups

- Record live budget evidence per installation (its own Change; a read-only probe still needs the Owner's go).
- Consumers adopt the counter and `spentBudget` through their own Changes.
- Enforcement, waiting or retrying on a spent budget is not part of this Change and needs its own PLAN.
- No WIRE, key, installation, activation, ruleset or publication is authorized by this Change.
