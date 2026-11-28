# C48 do

The DO of the merged PLAN (#3094), approved by the CPO. The one file changed is `engineering/github/branching-audit.sh`; `lineage.ts`, its verdicts, the workflow and the rulesets are untouched, so there is no WIRE.

- **A landing push** still reads the pull requests of each commit and one page of `pr_merge` records of its ref. Only when that page is full and lacks a pushed commit does it read one page of `merge_queue_merge` records of the ref, once for the push, and a commit is covered when either page holds it. A commit on neither page widens to the full read, as before.
- **A landing on `main`** therefore costs three calls for a one-commit push (pull requests of the commit, the `pr_merge` page, the `merge_queue_merge` page). A landing elsewhere stays at two.
- **Unchanged:** the unaccounted-merge check looks at `pr_merge` records only; the daily run and the dispatch read everything; every run prints `API calls: n`.

T1762 is green (three calls or fewer, no widening, exit 0, the Landing verdict of the pull request that landed). T1751 to T1764 are green.

Three calls is the target. The observed count of the first live landing on `main` after promotion is the evidence, and it goes in the ACT.
