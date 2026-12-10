---
id: GAP1
guid: 4d0ba9cd-ff62-45cd-aa49-682d115df4ab
---

# GAP1 - a node_modules symlink is not ignored

**Current (main):** `.gitignore` lists `node_modules/`; a symlink named `node_modules` is not ignored and is staged by `git add -A`.

**Target:** `node_modules` is ignored as a name: directories and symlinks, at every depth.

A declaration only: no status and no Test Case pointer.
