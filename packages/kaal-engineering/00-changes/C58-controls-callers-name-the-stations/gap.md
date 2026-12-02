# C58 gap

| Gap | Target artefact | Baseline | Gap |
| --- | --- | --- | --- |
| engineering/G148 | F250 | `13-source/controls/registry-run.mjs` calls `registryAt(files, station)` and `evidence-run.mjs` calls `findControls(files)`; neither names a station list | the library cannot lose its built-in list (controls/C227) until both callers pass this repository's seven stations |
