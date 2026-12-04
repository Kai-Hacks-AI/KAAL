---
id: REQ7
guid: c25fb1fd-2820-479b-b5b7-3064fa24d034
---

# REQ7 - Execute declared builds

Pick runs the package's declared build with a compiler version pinned, bundled and verified by PACKAGES, records the compiler name and version, and qualifies the emitted runtime files. A build that cannot run successfully yields no successful Pick receipt. Pick accepts `--compiler <directory>`, a directory holding a TypeScript compiler package that it verifies against the same pin and uses in place of the bundled one, so a wrong or missing compiler can be supplied through the public command; a missing directory, a missing compiler or another version yields no successful receipt. Pick accepts `--typings <directory>` in the same way for the `@types/node` package of REQ9: a directory holding it, verified against the typings pin and used in place of the bundled declarations; a missing directory, missing declarations or another version yields no successful receipt. Without a declaration, Pick continues to select existing npm-ready files.

[T8](test-cases/T8-declared-typescript-build.test.mjs) verifies TypeScript emission, reproducibility, offline invocation and failure handling. The fixture declares the build and supplies its source. PACKAGES supplies TypeScript 5.9.3.
