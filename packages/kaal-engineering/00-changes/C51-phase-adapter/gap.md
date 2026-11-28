# C51 gap

| Gap | Target artefact | Baseline | Gap |
| --- | --- | --- | --- |
| engineering/G141 | F108 | Change's judges (C270 #3117, PLAN only) take commits as `{ id, parents, changed, before, after }`; nothing in KAAL builds those facts from a pull request, and no entry runs a judge through the controls library; the repository has no commit-level observation of Cases | the step controls have no facts to judge and no entry to run, so they cannot be run even detectively |
