# DO - PACKAGES supplies Node typings to declared builds

See the [capability PLAN](../../../../../../../packages/kaal-packages/02-changes/C6/plan.md).

- G1: `@types/node` 24.19.4 is a pinned, bundled dependency. Pick verifies it, wires it in through `--typeRoots` (a project that declares its own `types` keeps them) and records it beside the compiler in the receipt.
- T10 and the change Case T-C6-G1 are executable and use only the installed command.
- The negative Case (bundled declarations missing or another version) is not executable yet. It needs the public way to supply an invalid compiler or typings that C5 is amending, so the same layout dependence is not built a second time.
