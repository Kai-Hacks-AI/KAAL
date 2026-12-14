# KAAL RELEASES

Guides work on this package. RELEASES owns release mechanics: a Release's declared identity, version and composition (deliverables, each with its own name and version, any artifact kind). It does not own readiness (PLANS), the Change container (CHANGES), the order of Releases (PRIORITISES), synchronized versions or JavaScript packaging (consumer policy).

- Source is TypeScript in `13-source`, built to `dist` (the command and the Skill under `dist/skills/kaal-releases`) from the declared build (`kaalBuild` in `package.json`) by the consumer that needs the output, for example Engineering CI before observing the Cases. Building is not a PACKAGES responsibility. `dist` is never edited or committed.
- The command is `kaal-releases composition <release-dir>`. Its result, exit codes and help are the common SHARES contract; SHARES is the one dependency, bundled from `vendor/` until it is on npmjs.
- The command `kaal-releases route --root <main-checkout> --from <branch> --into <branch> <path>...` answers whether a delivery fits the routes its paths declare (REQ3), from `<folder>/.kaal/config/release.conf` read from main. It enforces nothing; a consumer (Engineering) runs it from main.
- The `kaal-releases` Skill (`13-source/skills/kaal-releases`) is the guidance for checking a delivery and splitting a mixed one; follow it rather than restating it here.
- The Changes that introduce it are `02-changes/CHG1` (composition), `CHG2` (releases place), `CHG3` (routes), `CHG9` (release object `REL<n>`, `next`) `CHG10` (SYNC route, `--sync`), `CHG11` (configs below a `.kaal` folder, a SYNC into a collector), `CHG12` (one delivery, one complete route), `CHG13` (the first route config rides `wire/*`) and `CHG5` (release state `status` and the Release checks).
