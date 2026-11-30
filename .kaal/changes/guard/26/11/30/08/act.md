# guard/C236 act

A 4L retrospective of the Change, from the viewpoint of the agent that carried it. It closes C236 in its collector. What `main` teaches after the promotion is not claimed here.

## Liked

The PLAN named the Cases to move, so the DO could be checked by counting: the runner gave 72 Cases and the moved suite ran 72 of 72. The three outer-move Cases (guard/T1938, guard/T1939, guard/T1940) gave a fast signal whenever a shipped file started to name the Engineering path.

## Learned

- The first draft counted 225 Cases from `it(` text. The runner counts 72, one for each identifier. Counting with the runner before writing the PLAN would have saved the amendment (#3380).
- A moved suite takes its helpers with it: the harness path, the manifest generator, the root script and the Cases that read the old folder. Five Cases of the verification itself did (guard/T109, guard/T113, guard/N14, guard/T111 and guard/I8's host). Raising them as a narrow amendment (#3386) before the DO PR kept Case discipline.
- The moved files belong in the `node --test` list of `test:engineering`. The first attempt put them after the placement lane command, which resolves files against Controls' root, so Engineering failed with "is not a file" while every test passed.
- Shipped docs may name the suite files but no `engineering/` path and no Case id (guard/T30, guard/T107). The allocation rows and the generated trace rows keep to that.
- Two `Branching on pull_request` runs on one head can each fail on the concurrency cancel, and the required context stays red while any same-named run is failed. Re-running the failed jobs of each run once cleared it.

## Lacked

A host with Node 24 on PATH by default. The run on Node 22 failed 11 Cases that were not about the change, so the first reading was wrong until the version was found.

## Longed For

The Guard jobs in `ci.yml` read the declared suite folders, so a move does not leave a dead glob behind. That is Release's WIRE and needs its own go.

## Closed

guard/T1938, guard/T1939 and guard/T1940 are GREEN in the collector, and the moved suite runs in Engineering's lane. Guard declares no KAAL package, and the shipped manifest reports 50 identifiers as allocated to the publisher, not verified by this run. The `ci.yml` glob on the old path is still there. No WIRE, ruleset, retirement or publication was done or implied.
