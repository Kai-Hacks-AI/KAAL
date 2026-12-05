---
id: REQ10
guid: 0bbfcced-dab4-48ba-b9d8-c05399bc64c7
---

# REQ10 - Declared build carries non-TypeScript files

A declared build can name package files that are not TypeScript, such as a Skill's `SKILL.md`, its references and Case data, together with where each lands in the shipped output. Pick copies them unchanged into the Pick selection at the declared place, covers them in the receipt and its content integrity, and Pack ships them as it ships the emitted JavaScript. A declared source that is missing, or a destination that leaves the shipped output, yields no successful receipt. PACKAGES chooses no destination: the consumer declares where its files land, so what an Installer reads is the consumer's declaration and not a PACKAGES layout.
