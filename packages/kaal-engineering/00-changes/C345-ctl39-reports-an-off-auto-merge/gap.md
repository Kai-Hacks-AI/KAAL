# C345 gap

| Gap | Target artefact | Baseline | Gap |
| --- | --- | --- | --- |
| engineering/G177 | F282 | the rule `autoMerge` of lineage.ts already fails "Auto-merge is disabled", but the CLI of judge-auto-merge.mjs skips an off auto-merge as "nothing to judge until it is enabled", and branching-plain.yml has no `ready_for_review` event | a pull request whose auto-merge is off or later disabled is judged NOT-APPLICABLE, so an approved PR can sit clean and unarmed |
