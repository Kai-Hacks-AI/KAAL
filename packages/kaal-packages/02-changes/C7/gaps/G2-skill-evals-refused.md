---
id: C7-G2
guid: 75ba8d9a-fe8d-4e9b-a052-2a4cd6875dc1
targets: [0bbfcced-dab4-48ba-b9d8-c05399bc64c7]
---

# G2 - A Skill's evaluation definitions are refused in the tarball

**Current:** Pick refuses any `skills/<name>/evals/` file in the shipped selection, and the package standard says evaluation cases and fixtures stay outside the tarball.

**Target:** The `evals/` folder of a Skill, its definitions and fixtures, ships with the Skill. Evaluation results stay outside the tarball.

A declaration only: no status and no Case pointer.
