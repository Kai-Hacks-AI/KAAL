---
id: REQ13
guid: 713a8efc-c6c7-4cab-bb31-91ead270f435
---

# REQ13 - The Skill installs BOOTS so that it persists

The BOOTS Skill tells an agent to install BOOTS into a consumer with an installation that records it in the consumer's `package.json` (`npm install --save`), and says why: installing another package without recording BOOTS removes an unrecorded installation. It never suggests `--no-save` for BOOTS.
