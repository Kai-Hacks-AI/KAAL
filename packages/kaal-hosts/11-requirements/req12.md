---
id: REQ12
guid: dd0dab4e-3d9f-4f7c-91b7-a22180be2be8
serves: [hosts/I2]
---

# REQ12 - A HOSTS Case says what it targets, and the run chooses

Kai (2026-12-08): HOSTS splits what it abstracts into its own pieces and shows where a Case runs against the real thing and where against a made-up one. A Case is a contract test: the same Case can run against a fake and against the real thing, and the run decides. A Case that touches an abstraction of HOSTS declares it in its front matter under its own block, `hosts:` with `abstraction:`, which is `os` (the operating system: the runtime, files, commands and host facts, which behave differently on each operating system) `github` (the GitHub App and the release tag) or `npmjs` (the npm registry and the npm program, REQ15), and declares the `target` it supports, a list of `fake` and `real`. A Case that touches neither (HOSTS' own declarations and package description) declares neither. `target` is a common term and any package can adopt it; the `hosts:` block is HOSTS' own (each package has its own block). A Case whose `target` includes `real` imports no fake and hard-wires no endpoint: a remote endpoint comes from the run. Which target is wired at which station is the consumer's choice, never the Case's.
