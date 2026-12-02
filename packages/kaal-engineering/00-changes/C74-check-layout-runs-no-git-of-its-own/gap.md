# C74 gap

| Gap | Target artefact | Baseline | Gap |
| --- | --- | --- | --- |
| engineering/G164 | F272 | `packages/kaal-engineering/skills/kaal-engineering/scripts/check-layout.mjs` calls `git` directly | the file reaches the platform outside Hosting, so Hosting is not the only route |
