# DO - Execute declared TypeScript builds during Pick

Implements the [declared-build PLAN](../../../../../../../packages/kaal-packages/02-changes/C2/plan.md). Pick runs its pinned, bundled TypeScript compiler when a target declares a TypeScript build in a temporary workspace, verifies the exact version, and qualifies the emitted release tree. Pick preserves TypeScript’s emitted layout under the declared output directory and rewrites relative TypeScript imports to their JavaScript equivalents. Its receipt records the compiler name and version. Pick continues to select existing files when the target has no build declaration. Pack still consumes the Pick receipt and the selected `dist/`.

The source-side [T8 Case](../../../../../../../packages/kaal-packages/11-requirements/test-cases/T8-declared-typescript-build.test.mjs) verifies this behavior with an offline installed fixture.
