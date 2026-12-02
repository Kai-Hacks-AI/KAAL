# C71 gap

| Gap | Target artefact | Baseline | Gap |
| --- | --- | --- | --- |
| engineering/G161 | F269 | `engineering/change-isolation/check.mjs` calls `git` directly | the file reaches the platform outside Hosting, so Hosting is not the only route |
