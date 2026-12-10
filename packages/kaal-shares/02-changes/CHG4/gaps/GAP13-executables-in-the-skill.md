---
id: GAP13
guid: 59be50ec-bc92-4ca9-b680-00c85dd94981
targets: [14c08572-4262-4c6e-96a3-ec30aa651408]
---

# GAP13 - the executables sit outside the Skill

**Targets:** REQ12

**Current (main):** `bin` is `dist/cli.js`, `exports` is `./dist/index.js` and `files` lists `dist/`. The Skill carries guidance and evals only, so it is not self-contained and the package needs a runtime folder the Skill does not own.

**Target:** the command and the library live in the Skill's `scripts/` and `libs/`, the manifest points there, no `dist/` ships, and the public names are unchanged, as REQ12 states.
