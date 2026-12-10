---
id: REQ8
guid: 109cca55-6957-4498-9220-153eb4e0a075
---

The package ships its command inside its Skill: the source is in `13-source/skills/kaal-releases/scripts/`, `bin` names `skills/kaal-releases/scripts/kaal-releases.js`, and `files` lists only `AGENTS.md` and `skills/`. The built Skill folder alone runs the command from that location, from any working directory: the bundled dependency the command needs (the SHARES contract) is inside the Skill folder as built, never placed by the consumer or a Case. `help` exits 0, and a delivery with no path answers UNKNOWN with a `kaal-shares/result@1` line, never a pass.

Whether a Pick of the package reports anything outside the Skill is PACKAGES' check; this requirement states what the package builds and runs.

**Verified by:** TC16.
