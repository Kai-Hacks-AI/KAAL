# C61 act

A 4L retrospective of the Change, from the viewpoint of the agent that carried it. It closes C61 in the collector. What `main` teaches can only be recorded after the promotion, and is not claimed here.

## Liked

The CPO's review turned a Linux-default idea into a model of three equal platforms, with the rationale and the confidence kept apart. The DO then said plainly what it is: 50 files, all `estimated`, all three platforms kept, nothing proven.

## Learned

A classification read from file shape is an observation, not a proof of platform independence, and the first heuristic was wrong in one place (it called 16 files fresh-install by a loose word match; the tightened rule gives 3). The numbers in the record are the heuristic's own and are labelled so. A trial's savings estimate is a hypothesis until files are run per platform.

## Lacked

Any run per platform: no file's required set is reduced, because nothing observed supports it. Testing's `platforms` declaration (C86) does not exist yet, so this record is an interim in its vocabulary.

## Longed For

The second DO: each file run on each platform on a throwaway branch, so entries become `observed`; Testing's C86 as the single platform authority; the daily complete inspection assessed with Release after the 2 December delivery.

## Closed

G151, the platform need assumed and never declared, is closed as a record by T1923 (GREEN): 50 files, each with a platform set, a classification and a confidence. The engineering lane is 799 pass, 0 fail. No `ci.yml`, matrix, schedule, ruleset or WIRE change, and no coverage reduced.

## Sentence

Say What Was Read And What Was Run, And Never Claim The Second From The First.
