---
id: REQ7
guid: c25fb1fd-2820-479b-b5b7-3064fa24d034
---

# REQ7 - Execute declared builds

Pick runs the package's declared build with its exact compiler version, records the compiler name and version, and qualifies the emitted runtime files. A build that cannot run successfully yields no successful Pick receipt. Without a declaration, Pick continues to select existing npm-ready files.

[T8](test-cases/T8-declared-typescript-build.test.mjs) verifies TypeScript emission, reproducibility, offline invocation and failure handling. The Case takes the TypeScript 5.9.3 tarball through `KAAL_TYPESCRIPT_TARBALL`.
