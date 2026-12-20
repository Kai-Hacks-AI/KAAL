# KAAL PACKAGES

Private package for qualifying a KAAL package before Pack. Install from a local tarball. Before packing PACKAGES from source, run `npm ci --ignore-scripts --workspaces=false` in the package root to install its pinned bundled compiler. With Node.js 24 and npm, run `npm exec --offline -- kaal-packages pick <package-dir>`.

Every command prints one result of the common command contract (`kaal-shares/result@1`) and its exit code is the one the contract gives that result. Pick builds a clean `dist/` in a fresh delivery workspace; its report, with the path of `dist/` and of the sibling `pick.json` receipt, is `detail.report` of the result. Keep them together for Pack. `kaal-packages help` and `kaal-packages <command> help` print plain help (exit 0). A wrong invocation is an ERROR result with the usage in its diagnostics.

With `tar` on PATH, run `npm exec --offline -- kaal-packages pack <pick.json> --tool-tarball <installed-packages.tgz>`. Pack writes a verified npm tarball beside the handoff and reports its integrity, plus the PACKAGES version and tool tarball integrity.

`kaal-packages list <dir>` lists the packages directly under `<dir>` whose manifest declares `"kaal": {}` (an object, further keys are allowed). A declaration that is not an object is a FAIL, a manifest that cannot be read is UNKNOWN, a folder without a manifest is skipped. Nothing else registers a package.
