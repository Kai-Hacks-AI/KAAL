---
id: REQ9
guid: 1ab50406-e1da-4a8f-bb9b-5e049dd41fdf
---

`kaal-releases next --root <package>` names the legal next versions of the package's releases. It derives them from the `version` fields of the release records under `<package>/02-releases`, wherever the records sit; no path, Git, tag or registry is read, and nothing is stamped or published. After the highest prerelease `X.Y.Z-id.N` it names `X.Y.Z-id.(N+1)` and `X.Y.Z`; after the highest stable `X.Y.Z` it names `X.Y.(Z+1)-rc.0`, `X.(Y+1).0-rc.0` and `(X+1).0.0-rc.0`, in that order, in `detail.next`, with `detail.highest`. The answer is PASS (0). The inventory must be complete: a folder that cannot be listed, a record that cannot be read, a symlink (never followed) or a version that cannot be read makes the answer UNKNOWN (2) with a diagnostic naming it, never a candidate from partial history. With no release record it is UNKNOWN too, never a guessed first version: the Owner is asked. A missing `--root` is ERROR (3). The result and exit codes are the common KAAL command contract of SHARES. The Owner chooses among the candidates; each capability declares its own package version.

**Verified by:** TC19.
