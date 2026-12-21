# Notices of the acquisition tool

This folder declares the acquisition tool: tuf-js, the TUF reference client, pinned with its lockfile. It is installed only to acquire or check the trust material, never by a workflow, and its packages are not committed or redistributed. `npm ci` installs each package with its own license file.

Two of its packages are licensed under the Blue Oak Model License 1.0.0 (https://blueoakcouncil.org/license/1.0.0). They come in through `@tufjs/models`, which matches delegation paths with `minimatch`. The Owner accepted the license on #5291 and #5292, and the repository's dependency policy allows it by its SPDX identifier, BlueOak-1.0.0. No package is exempted by name.

| Package | Version | License | Source |
|---|---|---|---|
| `minimatch` | 11.0.19 | BlueOak-1.0.0 | https://github.com/isaacs/minimatch |
| `@isaacs/nonrecursive-glob-match` | 1.1.9 | BlueOak-1.0.0 | https://github.com/isaacs/nonrecursive-glob-match |

The license's notice condition is that anyone who gets a copy of the software also gets its terms or a link to them. Anyone who copies these packages out of the installed tool must keep their license files.

The tool's other packages are MIT: `tuf-js`, `@tufjs/models` and `@tufjs/canonical-json` (Copyright (c) 2022 GitHub and the TUF Contributors), `@gar/promise-retry`, `balanced-match`, `brace-expansion`, `debug` and `ms`. `@kaihacksai/kaal-foundation` is KAAL's own package.
