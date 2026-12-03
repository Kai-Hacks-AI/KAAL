# KAAL package standard

Pick qualifies the selected contents of one source package.

- The root contains `package.json`, `README.md`, and `LICENSE`. The manifest identifies the name, version and license and explicitly lists shipping contents in `files`. A package with `private: true` is distributed privately.
- npm's dry-run inventory shows the intended tarball. Literal paths included by `files` and each declared executable must be present in that inventory.
- A package that ships skills places them under `skills/<skill>/`, with `SKILL.md` delivered. The skill's `scripts/`, `references/`, and `assets/` may accompany it. KAAL GUIDES checks skill conformance.
- Source-side verification under `test/` or `15-test/` stays outside the tarball.
- Skill eval cases and fixtures under `skills/<skill>/evals/` and retained run evidence under `20-learning/rehearsal/` stay outside the tarball.

A successful Pick saves the selected files under their intended package paths. Its handoff records those paths, per-file integrity and the content digest. The content digest covers the sorted paths and file digests.
