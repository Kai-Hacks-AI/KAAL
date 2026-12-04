# DO - PACKAGES requirement Cases use only the public interface

See the [capability PLAN](../../../../../../../packages/kaal-packages/02-changes/C5/plan.md).

- G1: the standalone-installation Case reads the compiler identity from a Pick receipt and compares it with what `npm ls` lists for the installation.
- G2: Pick accepts the public `--compiler <directory>` toolchain input (amendment #3895, checked against the pin). The declared-build Case supplies a mismatched, empty or missing toolchain through it and never opens or rewrites the PACKAGES tarball or installation.
- The declared-build fixture target moved to `fixtures/pick-pack.mjs` so both Cases use it.
