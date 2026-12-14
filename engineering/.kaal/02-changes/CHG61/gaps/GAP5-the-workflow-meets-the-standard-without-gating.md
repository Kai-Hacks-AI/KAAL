---
id: GAP5
guid: ef007607-2485-40d8-b331-a8295abed03e
---

# GAP5 - the workflow meets the workflow standard and still never gates

**Current (main):** the workflow standard Case requires every `kaal-*.yml` to output its decision as data (an identify job with `changed`, `files`, `rows`) and its rows to output a result (`outcome`, `counts`, `failed`, `artifact`). The planned workflow has neither.

**Target:** the workflow has a job `identify packages impact` that outputs `decision` (`changed`, `files`, `rows`, from the paths the pull request changes) and the information row outputs `result`: outcome `UNKNOWN` when the reader could not run, `PASS` when it ran (a hint is information, not a failed verdict), with `counts`, `failed: []` and `artifact`. No other row waits for it and nothing requires it.

A declaration only: no status and no Test Case pointer.
