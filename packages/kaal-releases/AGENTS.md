# KAAL RELEASES

Guides work on this package. RELEASES owns release mechanics: a Release's declared identity, version and composition (deliverables, each with its own name and version, any artifact kind). It does not own readiness (PLANS), the Change container (CHANGES), the order of Releases (PRIORITISES), synchronized versions or JavaScript packaging (consumer policy).

- Source is TypeScript in `13-source`, built to `dist` from the declared build (`kaalBuild` in `package.json`) by the consumer that needs the output, for example Engineering CI before observing the Cases. Building is not a PACKAGES responsibility. `dist` is never edited or committed.
- The command is `kaal-releases composition <release-dir>`. Its result, exit codes and help are the common SHARES contract; SHARES is the one dependency, bundled from `vendor/` until it is on npmjs.
- The Change that introduces it is `02-changes/CHG1`.
