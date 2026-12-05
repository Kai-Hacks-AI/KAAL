# DO - Build KAAL BOOTS from TypeScript source

[BOOTS C3](../../../../../../../packages/kaal-boots/02-changes/C3/plan.md) moves the installer to TypeScript source in `13-source` and declares its build as `kaalBuild` in `package.json`. PACKAGES Pick compiles it into `dist/`, and `bin.kaal` and the Skill's command point to `dist/kaal.js`. Installer behaviour is unchanged.

[TC1](../../../../../../../packages/kaal-boots/11-requirements/TC1-install-and-discover.test.ts) now installs the tarball that PACKAGES Picks and Packs from the package directory (installed from the PACKAGES tarball and driven through its CLI only), asserts the tarball holds no source or TypeScript, and runs the same install, discovery and repeat steps.

The installer uses Node's modules through the `@types/node` that PACKAGES supplies to declared builds (PACKAGES C6), so BOOTS carries no local Node typings.
