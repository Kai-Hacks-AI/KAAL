# DO - Build KAAL BOOTS from TypeScript source

[BOOTS C3](../../../../../../../packages/kaal-boots/02-changes/C3/plan.md) moves the installer to TypeScript source in `13-source` and declares its build as `kaalBuild` in `package.json`. PACKAGES Pick compiles it into `runtime/`, and `bin.kaal` and the Skill's command point to `runtime/kaal.js`. Installer behaviour is unchanged.

[T1](../../../../../../../packages/kaal-boots/11-requirements/T1-install-and-discover.test.ts) now installs the tarball that PACKAGES Picks and Packs from the package directory, asserts the tarball holds no source or TypeScript, and runs the same install, discovery and repeat steps.
