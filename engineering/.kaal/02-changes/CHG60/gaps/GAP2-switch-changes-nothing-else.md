---
id: GAP2
guid: dec7f22e-24ad-4de8-bf5e-c2ac57192bae
---

# GAP2 - the switch changes nothing else

**Current (main):** the name rule and the rest of `route-line.sh` are one unconditional script, so there is no proof that switching the rule off leaves everything else alone.

**Target:** for every delivery the rule does not refuse (three-segment collectors, `wire/x`, `eval/<cap>`, `feature/x` into main, a SYNC, a proven no-op SYNC with `--no-change`), the output with the switch off and with the switch `exact` is byte-identical: the verdict line, the route table, the hints, the exit status and the `result` output. The switch decides the name rule only.

A declaration only: no status and no Test Case pointer.
