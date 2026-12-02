# C59 act

A 4L retrospective of the Change, from the viewpoint of the agent that carried it. It closes C59 in the collector. What `main` teaches can only be recorded after the promotion, and is not claimed here.

## Liked

The defect was found by reading the walker while building the C57 lane, and it was checked by running all 30 Cases by hand before any claim: all GREEN, so the gap was an assurance gap and not a hidden failure. The fix is one expression, and T1921 measures the gap directly (30 of 30 reached by no lane, then 0).

## Learned

A lane that names folders by pattern silently ignores a layout it does not know. The D4 folders `10-` to `15-` were invisible, so any scope that migrates its layout would have dropped out of the lane without a failure. The same blindness can exist wherever a lane lists files by explicit path (Guard's moved suites, for one).

## Lacked

A check that every `T<n>.test.mjs` in the repository is run by some lane. T1921 covers `engineering/testing` and the walker; nothing yet asserts the same for other trees (`packages/*/04-test`, `engineering/*/05-src`).

## Longed For

A repository-wide Case that lists every Case file and the lane that runs it, so a Case in no lane is a RED and not a discovery.

## Closed

G149, the 30 Cases of `engineering/testing` (T397 to T426) in no lane, is closed by T1921 (GREEN). The engineering lane is 829 pass, 0 fail. No Case moved, no layout migration, and no workflow, WIRE, flag or ruleset changed.

## Sentence

A Lane Is Only As Wide As The Folders It Knows.
