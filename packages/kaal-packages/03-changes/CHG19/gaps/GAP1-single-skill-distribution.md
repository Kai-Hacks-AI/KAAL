---
id: GAP1
guid: eca26da7-069d-4d17-a6ad-78bb24aa7f67
targets: [0e603435-9e31-4ee3-8be1-b9b3ab42c0cb]
---

# GAP1 - Pick reports content outside the Skill of a single-Skill package

**Current:** Pick selects what a package declares and judges nothing about where a single-Skill package keeps its content.

**Target:** For a package whose selection holds exactly one Skill, the Pick report lists each selected path that lies outside the Skill and is not essential package metadata (the manifest, README, licence, package-root `AGENTS.md` and the identity PACKAGES writes). A package that keeps all its content in the Skill lists none. A package with no Skill or several Skills is not judged. The verdict does not change.

A declaration only: no status and no Case pointer.
