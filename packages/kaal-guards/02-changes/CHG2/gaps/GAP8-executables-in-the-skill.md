---
id: GAP8
guid: 1b76a7ef-7198-4987-8828-f40c7218163e
targets: [99d14f9e-ffa8-480b-adb7-420d3a14c81d]
---

# GAP8 - the executables sit outside the Skill

**Targets:** REQ8

**Current (CHG1, once promoted):** `bin` is `dist/cli.js`, `exports` is `./dist/index.js` and `files` lists `dist/`. The Skill carries guidance only, so it is not self-contained and the package needs a runtime folder the Skill does not own.

**Target:** the command and the library live in the Skill's `scripts/` and `libs/`, the manifest points there, no `dist/` ships, and the public names are unchanged, as REQ8 states.
