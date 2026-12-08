---
id: REQ12
guid: dd0dab4e-3d9f-4f7c-91b7-a22180be2be8
serves: [hosts/I2]
---

# REQ12 - A HOSTS Case says what it runs against, and the run chooses

Kai (2026-12-08): HOSTS splits what it abstracts into pieces and shows where a Case runs against the real thing and where against a made-up one. A Case is a contract test: the same Case can run against a fake and against the real thing, and the run decides which. Every HOSTS Case declares in its front matter the `abstraction` it tests (`runtime`, `files`, `commands`, `host-facts`, `declarations`, `github`, `destination` or `package`) and the targets it supports, `runs-against`, a list of `fake` and `real`. A Case that supports `real` imports no fake and hard-wires no endpoint: a remote endpoint comes from the run. Which target is wired at which station is the consumer's choice, never the Case's.
