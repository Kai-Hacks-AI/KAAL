# C70 gap

| Gap | Target artefact | Baseline | Gap |
| --- | --- | --- | --- |
| engineering/G160 | F268 | 14 non-test sources outside `packages/kaal-hosting` run `git` directly; nothing fails a new one | a source can reach the platform outside Hosting, and the list cannot only shrink |
