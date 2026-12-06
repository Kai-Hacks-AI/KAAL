---
id: GAP1
guid: 5b0f2f83-2c9f-4d8a-9ac6-1d0e7a3b9f41
targets: [c25fb1fd-2820-479b-b5b7-3064fa24d034]
---

# GAP1 - Pick carries the dependencies a declared-build package bundles

**Current:** Pick of a package with a declared build and a bundled dependency is refused: the staged package reaches the dependency through a symlink, and Pick treats every bundled file as "not a regular file".

**Target:** Pick succeeds. The files of the bundled dependency are selected as regular files, with their own integrity and the dependency's own license and manifest, in the receipt and in the Pack inventory. The installed package runs with its bundled library and nothing else installed beside it. Pick still refuses a symlink among the build inputs and any path that is not a regular file.

A declaration only: no status and no Case pointer.
