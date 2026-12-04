# PLAN - Execute declared builds during PACKAGES Pick

## Intent

Let a package supply its own source and declarative build inputs while PACKAGES owns execution and qualification of the release tree. This supplies [TESTS B1](https://github.com/Kai-Hacks-AI/KAAL/pull/3807).

## Current and target

Pick selects npm-ready files today. When the target declares a build, Pick uses that declaration in a clean workspace and selects the resulting runnable release tree. The declaration identifies the compiler and exact version, inputs and expected output. PACKAGES verifies which compiler ran and records its identity and version with the resulting content integrity. The compiler is a third-party supplier. With no build declaration, Pick retains the existing copy behavior. Pack consumes the existing receipt and qualified `dist/` interface.

## Test Cases

- From the same declared TypeScript fixture and pinned compiler, two clean Picks produce identical declared paths and bytes. The release tree contains runnable JavaScript as its runtime code. Pack it, install it offline and run the installed entry point from `node_modules` on Node 24 or later.
- An absent compiler, a version mismatch or a failing build yields a failed Pick with no successful receipt.
- An npm-ready fixture with no declared build still produces the expected selection without invoking a compiler.

## Scope

PLAN for conditional execution and compiler traceability. Keep it outside the B2 promotion. The source package owns its declaration, and TESTS owns its observer.
