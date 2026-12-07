---
id: GAP3
guid: e29f18fc-55b2-4229-b1f9-fea5a1af7b0f
targets: [5e1afb9c-4442-41bc-8b29-1a5d5d9dc99d]
---

# GAP3 - `verify` reports the total: the packed tarball, installed, with its self-test

**Current:** The standard is judged, once GAP1 exists, on the content of `dist`. Nothing judges what is shipped as a whole, and nothing expects a package to ship a self-test.

**Target:** The `verify` result carries `detail.total`, a list of `{rule, status, detail}`: `tarball-matches-dist` (the tarball holds exactly the paths of the Pick receipt), `tarball-standard` (`skill-holds-scripts`, `no-dist-shipped` and `kaal-declared` evaluated again on the extracted tarball), `installs` (the tarball installs in a clean consumer), `help` (the installed command answers `help` in plain text with exit 0) and `self-test` (the manifest `kaal.selfTest` names the arguments of a self-test; the installed command run with them completes with exit 0; no declaration is FAIL). `help` and `self-test` apply only to a package that declares a `bin`. A package without one (a library, a guidance-only package) reads PASS with `applicable: false` for both, and declares no `selfTest`. Each status is PASS or FAIL. A package is not required to have Cases.

A declaration only: no status and no Case pointer.
