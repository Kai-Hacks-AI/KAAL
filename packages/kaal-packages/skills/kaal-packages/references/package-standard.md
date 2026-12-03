# KAAL package standard

Pick qualifies one package at one source revision.

- The root contains `package.json`, `README.md`, and `LICENSE`. The manifest identifies the name, version and license and explicitly lists shipping contents in `files`. A package with `private: true` is distributed privately.
- npm's dry-run inventory shows the intended tarball. Literal paths included by `files` and each declared executable must be present in that inventory.
- A package that ships skills places them under `skills/<skill>/`, with `SKILL.md` delivered. The skill's `scripts/`, `references/`, and `assets/` may accompany it. KAAL GUIDES checks skill conformance.
- Source-side verification under `test/` or `15-test/` stays outside the tarball.

A clean Git checkout supplies the revision. An export supplies the revision as a caller attestation after its files have been verified against that commit.
