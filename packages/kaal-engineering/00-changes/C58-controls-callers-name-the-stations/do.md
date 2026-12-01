# C58 do

Red to green: T1896 (F250) was RED (`13-source/controls/stations.mjs is absent`) on the collector tip; it is GREEN after this DO and is no longer a `.red.mjs` draft.

Changed: new `13-source/controls/stations.mjs`; `registry-run.mjs` and `evidence-run.mjs` pass `{ stations: STATIONS }`. The library ignores the option today, so no output changes, and station validation is kept once C227 lands because the list is passed.

Follow-ups the CPO named (not done here):
- One authoritative station declaration: today Release's list and this one are pinned equal by T1896. Which of them is the single source is for Release and Engineering to settle in a later Change (the package must not import `engineering/`).
- Superseded C46 (`kaal/engineering/controls-stations`, an older stale collector with the same idea): to be closed or reconciled explicitly; Kai deletes the branch.
