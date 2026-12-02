# C72 gap

| Gap | Target artefact | Baseline | Gap |
| --- | --- | --- | --- |
| engineering/G162 | F270 | `engineering/change-isolation/attest.mjs` calls `git` directly | the file reaches the platform outside Hosting, so Hosting is not the only route |
