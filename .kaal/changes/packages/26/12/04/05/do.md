# DO - PACKAGES supplies Node typings to declared builds

See the [capability PLAN](../../../../../../../packages/kaal-packages/02-changes/C6/plan.md).

- G1: `@types/node` 24.19.4 is a pinned, bundled dependency. Pick verifies it, wires it in through `--typeRoots` (a project that declares its own `types` keeps them) and records it beside the compiler in the receipt.
- T10 and the change Case T-C6-G1 are executable and use only the installed command.
- The negative obligation of T10 (missing or other typings yield no successful receipt) stays in the PLAN and T10 text. Its executable Case waits for the public invalid-input route defined in the C5 amendment (#3895); no Case depends on package internals.
