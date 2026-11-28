# C48 gap

| Gap | Target artefact | Baseline | Gap |
| --- | --- | --- | --- |
| engineering/G138 | F105 | a push to `main` makes 161 calls (two live runs after C47), because the narrow read finds no `pr_merge` record for a merge-queue landing and widens | every promotion spends the full read the Change was meant to remove |
