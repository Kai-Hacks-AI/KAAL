# RH2 - external eval of SHARES and of how other packages use it

Definition: `evals/external.json` of the Skill (`13-source/skills/kaal-shares/evals/`), with the four tasks of `evals.json`. Commissioning: `run-spec.json` in this folder. Runs live in `runs/<YYMMDD-NN>/run.json` and name the definition digest, the Skill digest and the tarball digests they ran. Results are never shipped; findings are a signal for the Owner, not a gate.

No run is recorded yet. The run PR (this folder) pins six packed tarballs in `tarballs/` (BOOTS, SHARES, PACKAGES, TESTS, CHANGES, GUIDES), supplies the deterministic P baseline in `p-baseline/` and records how they were packed in `pack-record/`. The other six allow-listed packages are UNKNOWN (not packed). A run is commissioned externally (Antigravity) from this PR.
