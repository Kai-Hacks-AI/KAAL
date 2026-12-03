# KAAL PACKAGES

Private package for qualifying a KAAL package before Pack. Install from a local tarball. With Node.js 24 and npm, run `npm exec --offline -- kaal-packages pick <package-dir>`.

Pick saves the selected files in a temporary directory and prints the path to its `pick.json` handoff. Keep that file and the sibling `content/` directory together for Pack.

With `tar` on PATH, run `npm exec --offline -- kaal-packages pack <pick.json>`. Pack writes a verified npm tarball beside the handoff and reports its integrity.
