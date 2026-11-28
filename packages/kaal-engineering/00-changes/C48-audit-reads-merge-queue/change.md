# C48 change

Asked by the Owner through the coordinator (28 Nov): report the measured API calls of C47, observed apart from the estimated baseline. The report found that the saving does not reach `main`.

## Observed (live runs after C47, the `API calls: n` line of the job log)

| Run | Event | Calls | Note |
| --- | --- | --- | --- |
| 46160820210 | push to a branch, a landing | 2 | narrow read, pass |
| 46160301504 | push to `main`, promotion C174 | 161 | "widened: the latest 100 merges of main hold no record of 127e5f1" |
| 46161596196 | push to `main`, promotion C201 | 161 | the same message for 9f91fc8 |

No daily run has happened since C47 (the only scheduled run is 05:18 on 28 Nov, before it), and no creation run was found. Both are evidence this Change still owes (below).

## Estimated baseline (not observed)

The full read before C47 pages through all activity and all pull requests. At today's sizes (about 12,700 activity records and 3,080 pull requests) that is of the order of 160 calls. It is derived from the page counts, not from a counter of a pre-C47 run.

## Cause (observed)

The repository activity of `main` on 28 Nov lists the landings of the merge queue as `activity_type: merge_queue_merge` (9f91fc8, 127e5f1, 994cc02 and the ones before it). The last `pr_merge` record of `main` is from 7 Nov. The narrow read asks for `activity_type=pr_merge`, so on a full page it never finds the pushed commit, and the rule that a record missing from a full page widens makes every landing on `main` widen. The rule is right; the question it asks is wrong for the merge queue.

## The design

In `narrow_landing`, a pushed commit is covered when the page of the ref holds its record under either type:

1. read `activity?...&ref=<ref>&activity_type=pr_merge` as today;
2. only if a full page lacks a pushed commit, read `activity?...&ref=<ref>&activity_type=merge_queue_merge` once, and count a commit covered when either page holds it;
3. if a commit is still on neither page, widen, as today.

A landing on `main` then costs three calls (pull requests of the commit, then the two pages) and a landing elsewhere stays at two.

- **Nothing weakens.** The unaccounted-merge check still examines `pr_merge` records only, as the full read does today; a merge-queue record is evidence that the commit is a landing, not an account for it. Whether the check should also examine `merge_queue_merge` records is a stricter audit and its own Change, not part of this one.
- **Widen on doubt** is unchanged: a commit on neither page, a full page of pull requests, more than 20 commits and an unknown `before` still read everything and never pass on a thin read.
- **No WIRE.** The change is in `engineering/github/branching-audit.sh`, read from the default branch's tip. No workflow, no ruleset, no `lineage.ts`.

## Design questions, with recommendations

1. **One unfiltered read instead of two typed reads.** Recommend no: a page without a type filter is mostly pushes, and a full page of those would hide the record. Two typed reads, the second only when needed.
2. **Skip the activity read when the commit's pull request is found.** Recommend no for this Change: the activity is what finds a merge no pull request accounts for.

## What this Change pins (Cases, plain `.test.mjs`)

- T1762: a push to `main` whose record is a `merge_queue_merge` behind a full page of `pr_merge` records makes at most three calls and reads no list to its last page, does not say it widened, and the audit passes with the Landing verdict of the pull request that landed (exit 0). RED until the DO. The fixture gains a `squash` option so the pull request has a head in the local repository and the verdict can be judged.
- T1763: a commit with no record under either type on full pages widens and never passes on the thin read. GREEN guard.
- T1764: a merge-queue record does not excuse a `pr_merge` that no merged pull request accounts for. GREEN guard.

## Evidence this Change owes after promotion

The `API calls: n` of the first live landing on `main`, of the first daily run after C47 (05:18) and of the first collector creation, each labelled observed, apart from the estimated baseline above.

## Not in this Change

A workflow change, a WIRE, a ruleset change, `lineage.ts`, a stricter unaccounted-merge check, and any other spender of the token.
