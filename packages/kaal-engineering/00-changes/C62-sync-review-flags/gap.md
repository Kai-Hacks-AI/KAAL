# C62 gap

| Gap | Target artefact | Baseline | Gap |
| --- | --- | --- | --- |
| engineering/G152 | F256 | `flags.json` holds rows for release/CTL23, CTL37, CTL38 and others (observed: 7 flag names); none for CTL7, CTL8 or CTL9; `sync-review.yml` reads two repository variables | the sync switches live outside the flag file Engineering owns, so they are not validated, reviewed or versioned with it, and the reviewer (data) has no home |
