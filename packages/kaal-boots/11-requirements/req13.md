---
id: REQ13
guid: 713a8efc-c6c7-4cab-bb31-91ead270f435
---

# REQ13 - BOOTS is installed so that it persists

BOOTS is installed into a consumer in a way that records it in the consumer's dependency declarations, so that installing or removing other packages later does not remove it. This holds whatever the package manager. The BOOTS Skill tells an agent to install BOOTS that way and says why. With npm, the current implementation and the only one verified, that is `npm install --save`; the Skill never suggests an installation that leaves BOOTS unrecorded (`--no-save`).
