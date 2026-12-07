---
id: GAP2
guid: e142664d-25a2-460f-92e0-4545a2f7191a
targets: [bea9f707-c713-4098-ab0b-95c21f7b5d9f]
---

# GAP2 - A missing installation is UNKNOWN

**Current:** A package that declares a bundled dependency whose `node_modules` entry is absent reads `needs-fix`, as if the package were at fault. The same package reads ready-to-pack once its dependencies are installed.

**Target:** When the source tree has no installed copy of a declared bundled dependency, the Pick verdict is `unknown`, the report names each missing dependency, and the exit code is 2. A fault Pick can establish (for example a missing licence) keeps the verdict `needs-fix` and exit 1 even when something else is also unknown. An installed dependency that is broken stays `needs-fix`.

A declaration only: no status and no Case pointer.
