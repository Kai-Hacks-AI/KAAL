# C297 gap

| Gap | Target artefact | Baseline | Gap |
| --- | --- | --- | --- |
| engineering/G168 | F274 | `references/package-layout.json` names `scripts` as a child of `13-source` and says nothing of how executables and libraries sit inside it; kaal-controls has about 21 libraries flat in `scripts/` beside its executables (reported by Controls) | no rule tells an owner where a library goes, so executables and libraries mix and nothing can judge it |
