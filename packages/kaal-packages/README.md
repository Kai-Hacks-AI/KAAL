# KAAL PACKAGES

Private package for qualifying a KAAL package before Pack. Install from a local tarball. With Node.js 24 and npm, run `npm exec --offline -- kaal-packages pick <package-dir>`.

Pick builds a clean `dist/` in a fresh delivery workspace and prints its path and the path to the sibling `pick.json` receipt. Keep them together for Pack.

With `tar` on PATH, run `npm exec --offline -- kaal-packages pack <pick.json> --tool-tarball <installed-packages.tgz>`. Pack writes a verified npm tarball beside the handoff and reports its integrity, plus the PACKAGES version and tool tarball integrity.
