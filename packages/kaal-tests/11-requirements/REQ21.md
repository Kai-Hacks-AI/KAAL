---
id: REQ21
guid: 705614a1-6aa4-4818-b3b9-000c955a29a6
---

kaal-tests depends on the published `@kaihacksai/kaal-shares` at an exact version, as an ordinary dependency that npm resolves from the registry. The package vendors no copy of SHARES and bundles none. Its commands, exit codes and reports are the same whether SHARES arrives bundled or from the registry.
