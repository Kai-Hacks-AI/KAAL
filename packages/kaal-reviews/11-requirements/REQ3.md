---
id: REQ3
guid: 10f61860-d334-4ca8-860c-b2b76a7f3e88
---

An agent arm starts in a scrubbed environment: a working folder holding only AGENTS.md (and, in arm B, the installed Skill) and an environment that holds no credential (no `GITHUB_TOKEN` and no variable whose name contains TOKEN, KEY, SECRET or PASSWORD). The names of the variables passed on, and the files placed, are recorded in the cell.

**Verified by:** With `GITHUB_TOKEN` and `NPM_KEY` set in the parent, a fixture agent that dumps its environment and folder sees neither; the record lists the variables and files it saw; arm A holds no Skill file.
