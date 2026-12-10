# RH2 - external eval of SHARES and of how other packages use it

Definition: `references/external-eval.json` of the Skill (`13-source/skills/kaal-shares/references/`; before CHG4 it was `evals/external.json`, and the runs recorded before then keep that path), with the four tasks of `evals/evals.json`. Commissioning: `run-spec.json` in this folder. Runs live in `runs/<YYMMDD-NN>/run.json` and name the definition digest, the Skill digest and the tarball digests they ran. Results are never shipped; findings are a signal for the Owner, not a gate.

No run is recorded yet. The run PR (this folder) pins six packed tarballs in `tarballs/` (BOOTS, SHARES, PACKAGES, TESTS, CHANGES, GUIDES), supplies the deterministic P baseline in `p-baseline/` and records how they were packed in `pack-record/`. The other six allow-listed packages are UNKNOWN (not packed). A run is commissioned externally (Antigravity) from this PR.

Isolation (CPO amendment): the installed SHARES package itself carries `skills/kaal-shares/evals/` with the assertions and expected outcomes. The scorer works in its own environment with the pinned tarballs unchanged. Every agent workspace is a separate directory from which that material is deleted first (arm A also has no Skill at all; arm B has the Skill without `evals/`), and is checked against the allowed contents before the agent starts. See `isolation` in `run-spec.json`.

Scope of the packing: the PACKAGES Pick workaround (`pack-record/`) is accepted for this exploratory evaluation only, not as publication readiness.
