# release/C266: each collector has at most one open Promotion PR

## Reason
Owner (Kai, 1 Dec): the second simplified Dispatcher Change. What exists: GitHub keeps one open pull request per head and base, so a second PR from the same branch name into `main` is refused (`raise.mjs` relies on that refusal), and `decide.mjs` skips `already-open` by head name. Both are about the **name of the envelope**. The principle is that the content counts: a collector's Changes can be promoted twice through two different heads (a copy branch, a second branch carrying the same collector commits), and neither guard sees it. This Change makes "at most one open Promotion PR per collector" a control over content.

## The contract
- Unit: a collector is identified by the Changes it carries (the Change ids of its `00-changes` folders against main), not by a branch name. Two open PRs into `main` are promotions of the same collector when they carry at least one Change id in common.
- A pure verdict over plain data: `{ promotions: [{ number, head, carried: [ids] }] }` gives PASS when no Change id appears in two open promotions, FAIL naming the PRs and the shared ids otherwise, and UNKNOWN when the carried Changes of any open promotion cannot be read (never PASS).
- Reuse: the origin of a promotion is already judged by release/CTL40 (head is a collector, hotfix or wire branch); the carried Changes are read with the facts of `05-src/phase/lib/collector.mjs`. This control adds only the cross-PR question. Whether the judge itself lives in kaal-controls (generic over "items and the ids they carry") or in a thin Release adapter is Controls' decision; the Case below names the Release adapter as the contract. Hosting provides the open-PR read (`openPromotions` of `gather.mjs` moves behind it when Hosting offers it).
- The Dispatcher consumes the verdict instead of its own `already-open` by head name: a collector whose Changes are already in an open promotion is a skip naming that PR. Its other skips stay.
- Detective first (reports and does not block), advisory behind a flag by the usual lifecycle, off to advisory to on via SOAK; requiring it in a ruleset is a later Owner decision.

## Equivalent protection
Nothing is weakened: GitHub's one-per-head-and-base refusal stays, `decide`'s skip stays until the verdict replaces it with a stricter one (same head or any shared Change). Unreadable carried Changes are UNKNOWN, never PASS.

## Cases (red drafts)
- release/T2012: two open promotions with the same collector name are FAIL; two with different heads that carry a common Change id are FAIL naming both PRs and the id; disjoint ids are PASS. Red today: there is no verdict.
- release/T2013: an open promotion whose carried Changes are unreadable gives UNKNOWN, and `decide` skips (never raises) a collector whose Changes are already carried by an open promotion under another head. Red today: it raises.

## Carried Cases
The Dispatcher Cases of release/C73 and release/C93; release/CTL40's Cases; all Cases of release-management run.

## Order
PLAN, DO, ACT into the collector `kaal/release/one-promotion-per-collector`, then SYNC and promotion at the CPO's timing. It follows release/C265 in the Dispatcher's order, and both stay behind npmjs.

## Not in this Change
No ruleset, no required check, no flag turned on, no workflow change; no "next promotion", SYNC or merge-readiness question; no ACT dispatch.
