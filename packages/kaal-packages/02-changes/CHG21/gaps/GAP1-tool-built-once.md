---
id: GAP1
guid: bf0b3e01-9bac-4ac6-8422-b006a5eeea66
targets: [f1df2337-9151-4eb1-bbbc-e3b6db438b65]
---

# GAP1 - The tool is built and packed once per run

**Current:** The build fixture copies the package, runs `npm ci` and `npm pack`, and installs the tool in every Case. A run of the suite repeats this for each Case file.

**Target:** The standard `node --test --test-global-setup` file builds and packs the tool once per run and removes it in its teardown. When the environment names a prepared tool tarball (`KAAL_PACKAGES_TOOL_TARBALL`), the fixture installs that tarball and runs neither `npm ci` nor `npm pack` of the package. The Cases behave the same through the installed tool. Without the variable the fixture builds its own as today.

A declaration only: no status and no Case pointer.
