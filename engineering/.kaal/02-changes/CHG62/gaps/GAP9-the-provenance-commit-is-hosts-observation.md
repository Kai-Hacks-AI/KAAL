---
id: GAP9
guid: cdbd3bd8-6665-488f-bd0d-331792bf22ee
---

# GAP9 - the provenance commit is HOSTS' observation, and Confirm does not resolve the relation itself

**Current (collector):** Confirm sets the provenance commit P to empty, as a placeholder "until HOSTS supplies it". The `# tag-confirm-begin` block then resolves the relation in workflow code: `git merge-base --is-ancestor M P` and `git diff M P -- <package>`.

**Target:** P comes only from HOSTS' `observeProvenance` (REQ22, CHG26, with `source` from CHG28). It is called with the name, version and tarball integrity of the original Ship receipt, and with the verifier the composition supplies. P is the `source.commit` the attestations state, when every attestation is authentic and bound. Confirm establishes the relation by comparing two recorded facts, not by resolving git:

- P must equal D, the dispatch commit recorded in the staging run's `stage.json` (`dispatchedRevision`).
- M's relation to D (D descends from or equals M, and the package is unchanged apart from `02-releases`) is the verdict of the existing guard, which ran in that same staging run at D. Confirm already accepts only a successful staging run of this workflow on main, and in that run the guard, the release tag and the tag protection checks all passed. It is not resolved again.

**How one HOSTS observation is read.** The rule takes HOSTS' result as the contract states it (REQ22): its `outcome`, and per attestation `authentic`, `bound` and `source`. It ignores no attestation and adds no verifier of its own. Applied in this order:

1. **UNKNOWN** when there is no readable observation, or the recorded D is not a full commit.
2. **FAIL** when HOSTS' outcome is FAIL, or any attestation is `authentic: false`. This holds whatever else the observation holds, so an apparently valid attestation beside it changes nothing. A rejection stays a FAIL, as in HOSTS.
3. **UNKNOWN** when HOSTS' outcome is anything but PASS (UNKNOWN, ERROR or none), even if an attestation looks valid. Until HOSTS establishes authenticity, binding and source are claims, so neither FAIL nor PASS is drawn from them.
4. **UNKNOWN** when a PASS observation states no attestation, or contradicts itself: an attestation that is not `authentic: true`.
5. **FAIL** when any attestation is `bound: false`, or any attestation that states a source names a full commit other than D. This covers attestations that name different commits; the reason names M, D and every commit named. Every attestation must be bound, not just one.
6. **UNKNOWN** when any attestation is `bound: null`, when no attestation states a source, or when one states a source without a full commit. npm's publish attestation states no source (HOSTS reports `source: null`), and its SLSA provenance states the commit; both must still be authentic and bound.
7. **PASS** otherwise: P is the one commit the attestations state, and P equals D.

The FAILs in step 5 are checked before the UNKNOWNs in step 6, so missing evidence in one attestation never hides a contradiction in another.

The block writes its verdict (PASS, FAIL or UNKNOWN) and its reason as step outputs, and exits non-zero unless the verdict is PASS. The step of GAP7 that always runs reads that verdict. Confirm passes only when the step succeeded and the verdict is PASS; otherwise Confirm fails naming FAIL or UNKNOWN, and a missing verdict counts as UNKNOWN. So the distinction reaches the overall verdict.

A declaration only: no status and no Test Case pointer.

**Amendment 4:** the block no longer exits non-zero unless the verdict is PASS. It writes the verdict and reason, and exits 0 for every verdict. Only a block that cannot report fails its step. The always-run step of GAP7 turns FAIL and UNKNOWN into a failed Confirm ([GAP10](GAP10-the-relation-step-conceals-no-failure.md)). The ordered rule is unchanged.
