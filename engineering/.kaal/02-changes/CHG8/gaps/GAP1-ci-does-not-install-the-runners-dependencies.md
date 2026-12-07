---
id: GAP1
guid: d83d8d24-ec5d-409d-90d4-7ef622e667d3
---

# GAP1 - CI does not install the dependencies of the runner itself

**Current (main):** `kaal-tests.yml` installs the root and each affected package's lockfile. The runner's own dependencies are missing whenever `kaal-tests` is not the package under test, so the runner cannot start.

**Target:** Every workflow source that runs `kaal-tests` installs the runner's locked dependencies (`npm ci --ignore-scripts --prefix packages/kaal-tests`) before its first `kaal-tests` command, whatever package the pull request touches.

A declaration only: no status and no Case pointer.
