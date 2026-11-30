# C64 gap

| Gap | Target artefact | Baseline | Gap |
| --- | --- | --- | --- |
| engineering/G154 | F258, F259, F260 | the placement lane judges a report with `judgeLane` (its own allowance from `planned-red.json`); the other lanes (`Workspaces`, `Acceptance`, `Engineering`, Hosting, Guard) end on the exit code of their command (observed: `ci.yml` runs each through `kaal-guard run --check`); nothing says what `previous` is on a SYNC or a promotion | a red cannot be judged as one ratchet across the lanes, and a merge or promotion would read as "baseline grew" |
