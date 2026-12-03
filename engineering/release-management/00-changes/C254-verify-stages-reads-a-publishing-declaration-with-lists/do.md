# release/C254 DO

Amendment 1 (#3698, approved): the carried Case release/T1983 (release/C247) asserted the literal source line `` `refs/tags/${publishing.target}` `` that this Change replaces. Its Publishing assertion now asserts ``(publishing.targets ?? [publishing.target]).map((t) => `refs/tags/${t}`)``; its Promoting and parts assertions are unchanged; the title names Publishing's own declaration read.

## Where the edit lives
T1983 reached `main` through release/C247 (#3523) and is not in this collector yet. The edited file is therefore placed here at its path (`00-changes/C247-verify-stages-reads-several-targets/T1983.test.mjs`). When main is merged into this collector (the SYNC, #3696), the two versions meet as an add/add conflict, and **the resolution is this collector's edited version**, recorded in the merge commit. Nothing else conflicts. No judge line, declaration, ruleset source or other Case changes.

## Check
On the collector with this file, the Cases of 05-src/stages, wiring/rulesets, C35, C66, C168, C247 and C254 pass; T1983 passes against this collector's `judge.mjs`. On the merge result with main, T1983 (edited) passes and the unedited main version would fail, which is the red this edit removes.
