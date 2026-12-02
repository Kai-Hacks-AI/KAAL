# guard/C213 act

A 4L retrospective of the Change, from the viewpoint of the agent that carried it. It closes C213 in its collector. What `main` teaches after the promotion is not claimed here.

## Liked

The CPO's three holds each named a gap a green Case would not have shown. The first DO made the successor look right by appending the identity lines to it, which manufactured the evidence; the amended PLAN uses the files as installed on main and adds the cases where the successor lacks the identity and where both files are missing. The second hold separated a successor that carries the identity from a swap that has landed, and the classifier `landed()` came out of it with seven Cases. Release's answer on skipping a retired job by name, and Core's ids, arrived within minutes.

## Learned

- A Case that reads an installed workflow file by its legacy name breaks the moment a WIRE removes the file. One resolver over the declared successors fixes the three Cases at once, and a list kept by hand goes stale with the next swap. Deriving the landed swaps from the installed files, on the evidence of the WIRE (identity in the successor, legacy absent or marked `(legacy`), needs no edit per swap.
- A collector that outlives a swap deadlocks. After swaps 1 and 2 the required `Branching` and `Change Isolation` jobs exist only on main, so no PR into the old collector could report them. A SYNC cannot rescue it: verify Sync fails any merge that conflicts (CTL7), and the collector's squash-merged earlier versions of the same files conflicted with main's final ones.
- The way out was the hotfix #3244 straight to main with the approved content unchanged, on the Owner's choice, and a fresh collector for the ACT. Closing the superseded PRs and the stale sync cost two extra rounds.
- A Windows acceptance job failed once on a host directory that was not empty, in a package this Change does not touch; it passed in the merge queue.

## Lacked

A cheap path for a collector that falls behind a WIRE on main: a sync that may carry the collector's own version of a file, or a rule that a collector is cut again from main after a swap. The ids reservation lives in messages, not in a place the DO can read, which the CPO also noted.

## Longed For

The post-2-December Guard target: capabilities, Changes and delivery folders declare what is guarded and Guard walks the folders, so the Cases stop reading installed workflow files at all, with a library and a Skill for agents. T32, the fixture-pinned check identities, can then retire in favor of the controls.

## Closed

The CPO accepts intermediate states (identity present, legacy not yet marked) as not landed and excluded from retirement simulation for this narrow migration fix only, not as a general retirement mechanism. Classification does not authorize retirement of a legacy workflow: that stays its own WIRE and Owner decision. The mechanism is closed: guard/D20 and guard/T1848 are GREEN on main (#3244). No WIRE, ruleset, retirement or publication was done or implied.
