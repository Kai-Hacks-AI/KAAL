# DO - PACKAGES supplies Node typings to declared builds

See the [capability PLAN](../../../../../../../packages/kaal-packages/02-changes/C6/plan.md).

- G1: `@types/node` 24.19.4 is a pinned, bundled dependency. Pick verifies it, wires it in through `--typeRoots` (a project that declares its own `types` keeps them) and records it beside the compiler in the receipt.
- T10 and the change Case T-C6-G1 are executable and use only the installed command.
- The negative obligation of T10 is executable now: a mismatched or missing `@types/node` supplied through the public `pick --compiler <directory>` toolchain input (C5, #3895, on main) yields no successful receipt. No Case depends on package internals. The toolchain fixture is a `node_modules` directory holding PACKAGES' own installed dependencies with their transitive packages.
