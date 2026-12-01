# release/C266: no Change is carried by two open Promotion PRs

## Reason
Owner (Kai, 1 Dec): the second simplified Dispatcher Change; CPO alignment on this PLAN: there are **two independent safeguards**, and they must not be equated.
1. **At most one open Promotion per collector.** Existing branch-level safeguard, retained as it is: GitHub keeps one open pull request per head and base (`raise.mjs` relies on its refusal), and `decide.mjs` skips `already-open` by head name. Nothing here changes it.
2. **No Change id carried by more than one open Promotion**, regardless of collector or branch. New, content-based: a Change can be carried by two open promotions through two different heads (a copy branch, a second branch with the same commits, a hotfix that re-carries a Change), which the branch-level safeguard cannot see. Overlapping Changes are not collector identity: two different collectors never share a Change id by design, so a shared id is itself the finding, whatever the heads are called.
This Change adds safeguard 2 as a control over content.

## The contract
- A pure verdict over plain data: `{ promotions: [{ number, head, carried: [ids] }] }` gives PASS when no Change id appears in two open promotions, FAIL naming the PRs and the shared ids otherwise, and UNKNOWN when the carried Changes of any open promotion cannot be read (never PASS). It judges Change ids only; it never compares or derives collector identity, and it never replaces safeguard 1.
- Reuse: the origin of a promotion is already judged by release/CTL40; the carried Changes are read with the facts of `05-src/phase/lib/collector.mjs`. Whether the judge itself lives in kaal-controls (generic over "items and the ids they carry") or in a thin Release adapter is Controls' decision; the Case below names the Release adapter as the contract. Hosting provides the open-PR read.
- The Dispatcher consumes the verdict of this control, in addition to its existing `already-open` guard (which stays): PASS permits raising (subject to every other guard), FAIL prevents raising with a named skip, UNKNOWN prevents raising, and a **missing** verdict prevents raising. A missing or UNKNOWN verdict never permits a raise. The Dispatcher defines nothing of its own about overlap: it is an actor on the timelines, not a control.
- Detective first (reports and does not block), advisory behind a flag by the usual lifecycle, off to advisory to on via SOAK; requiring it in a ruleset is a later Owner decision.

## Equivalent protection
Nothing is weakened: safeguard 1 (GitHub's one-per-head-and-base refusal and `already-open`) stays exactly as it is; safeguard 2 only adds. Unreadable carried Changes are UNKNOWN, and a missing verdict never raises.

## Cases (red drafts)
- release/T2012 (the control): two open promotions carrying a common Change id are FAIL whatever their heads are called (different heads, and the same head too), naming both PRs and the id; disjoint ids PASS; the verdict reads no head name for identity (the same ids under swapped head names give the same verdict). Red today: there is no verdict.
- release/T2013 (consumption): UNKNOWN carried Changes give UNKNOWN; the Dispatcher raises on a PASS verdict, and does not raise on FAIL, on UNKNOWN, or on a missing verdict; and the existing `already-open` guard still skips a collector with an open promotion even when the control says PASS (the two safeguards are independent). Red today: there is no consumption.

## Carried Cases
The Dispatcher Cases of release/C73 and release/C93; release/CTL40's Cases; all Cases of release-management run.

## Order
PLAN, DO, ACT into the collector `kaal/release/one-promotion-per-collector`, then SYNC and promotion at the CPO's timing. It follows release/C265 in the Dispatcher's order, and both stay behind npmjs.

## Not in this Change
No ruleset, no required check, no flag turned on, no workflow change; no change to the branch-level safeguard; no "next promotion", SYNC or merge-readiness question; no ACT dispatch.
