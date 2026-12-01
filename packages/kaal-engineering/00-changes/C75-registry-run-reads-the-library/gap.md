# C75 gap

| Gap | Target artefact | Baseline | Gap |
| --- | --- | --- | --- |
| engineering/G165 | F273 | `registry-run.mjs` imports `registryAt` from the shim `scripts/registry.mjs` | Controls cannot delete the git-running shim, which blocks its npm gate |
