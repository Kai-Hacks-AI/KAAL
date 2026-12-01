# release/C296 Case drafts (red, ids by hand)

- **T2200** RAISE consumes verdicts only: given the verdicts of demand Act and verify Act for a collector, the decision is the same whatever its pull request title or body says (including an ACT whose body is free text). Red until release/C265's DO.
- **T2201** each state reads one fact, and UNKNOWN in any state of a handover gives no raise (missing evidence, an unreadable collector, an unknown verdict).
- **T2202** Executed: a handover already raised is not raised again, also when a retry runs in the race between looking and creating; another revision of either side is another handover.
- **T2203** Stationary: when the collector tip read right before the write differs from the tip judged, nothing is raised.
