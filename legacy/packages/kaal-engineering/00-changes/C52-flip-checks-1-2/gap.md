# C52 gap

| Gap | Target artefact | Baseline | Gap |
| --- | --- | --- | --- |
| engineering/G142 | the flags file stands `on` for checks 1 and 2 | `adoption-ready --root .` on main reports exactly 16 gaps, each "the flag is advisory, not on" (12 for the branching sources, 4 for change isolation) | the plain entries of checks 1 and 2 would run advisory after the swap, so a violation would be reported and never refused |
