# DO - PACKAGES requirement Cases use only the public interface

See the [capability PLAN](../../../../../../../packages/kaal-packages/02-changes/C5/plan.md).

- G1: the standalone-installation Case reads the compiler identity from a Pick receipt and compares it with what `npm ls` lists for the installation.
- G2: the declared-build Case installs tarball variants (other bundled compiler, no bundled compiler) through the shared fixture and runs the same command.
- The declared-build fixture target moved to `fixtures/pick-pack.mjs` so both Cases use it.
