# C66 gap

| Gap | Target artefact | Baseline | Gap |
| --- | --- | --- | --- |
| engineering/G156 | F262, F263 | observed: Controls has the generic drift judge (`judgeDrift`, `judgeDriftSet`, controls/C187) in the collector `kaal/controls/drift`, not on main; `wire-judge.mjs` compares an install with its source once, at the merge of the WIRE; nobody runs a comparison afterwards. Reported by Release and not re-verified by me: `verify --github` checks Guard declarations only; rulesets, variables, Apps and secrets have no filed truth; "not yet installed" carries no age | an installed file can differ from its source, or lag behind it, unseen and without end |
