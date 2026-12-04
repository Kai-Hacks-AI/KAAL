---
id: REQ7
guid: c25fb1fd-2820-479b-b5b7-3064fa24d034
---

# REQ7 - Execute declared builds

Pick runs the package's declared build with a compiler version pinned, bundled and verified by PACKAGES, records the compiler name and version, and qualifies the emitted runtime files. A build that cannot run successfully yields no successful Pick receipt. Pick accepts `--compiler <directory>`, a directory holding the whole build toolchain (a `typescript` package and, for REQ9, an `@types/node` package) that it verifies against the pins and uses in place of the bundled ones, so a wrong or missing compiler or typings can be supplied through the public command; a missing directory, a missing package or another version yields no successful receipt. Without a declaration, Pick continues to select existing npm-ready files.

[T8](test-cases/T8-declared-typescript-build.test.mjs) verifies TypeScript emission, reproducibility, offline invocation and failure handling. The fixture declares the build and supplies its source. PACKAGES supplies TypeScript 5.9.3.
