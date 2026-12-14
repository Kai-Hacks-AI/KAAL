---
id: GAP1
guid: 9b98e0fa-38a2-470d-9a6d-4ae6644aa746
---

# GAP1 - the row exists in the workflow source and has the shape of an information row

**Current (main):** `outdated-hint.sh` (CHG58) is a script that no row calls; `engineering/13-source/github/workflows/` holds no workflow for `packages`.

**Target:** a workflow source `kaal-packages.yml` beside the others, named `KAAL packages`, triggered by `pull_request` only, with `permissions: contents: read`, no secret and no `pull_request_target`. Its first fixed-name job is `open packages dependencies`; the workflow is the place where Engineering later integrates other PACKAGES checks, each by its own Change (an information row, never required, standard item 9). Every action it uses is pinned by commit SHA with its version in a comment. A marked step (`# hint-begin` to `# hint-end`) calls `bash .github/scripts/outdated-hint.sh . kaal-changed.txt`, where `kaal-changed.txt` is the list of paths the delivery changed.

A declaration only: no status and no Test Case pointer.
