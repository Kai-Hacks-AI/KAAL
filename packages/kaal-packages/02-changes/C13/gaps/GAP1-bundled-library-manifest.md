---
id: GAP1
guid: 8e65987e-4ff3-4a61-8c4b-4444cc009d8d
targets: [18e08743-a34b-4095-9795-5c810be05c5d]
---

# GAP1 - A bundled KAAL library keeps the installed PACKAGES valid and standalone

**Current:** The installed PACKAGES is invalid for `npm ls`: its manifest names the bundled SHARES library by a `file:vendor/…tgz` path that does not exist where PACKAGES is installed. Nothing tells a bundled KAAL library from a KAAL package that PACKAGES depends on.

**Target:** An installed PACKAGES is valid for `npm ls`. Every `@kaihacksai/*` dependency in its manifest is named by a plain version, is listed in `bundleDependencies`, and is installed inside the package itself. No KAAL package has to be installed beside it. How the library is obtained while it is built, such as a vendored tarball resolved through the lockfile, is a development concern and is not visible in the installed manifest.

A declaration only: no status and no Case pointer.
