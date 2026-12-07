---
id: REQ19
guid: bea9f707-c713-4098-ab0b-95c21f7b5d9f
---

# REQ19 - A missing installation is UNKNOWN, not a package fault

When Pick cannot judge a package because its declared bundled dependencies are not installed in the source tree, it reports the verdict `unknown` and names what is missing. A fault that Pick can establish stays `needs-fix` and takes precedence over what it could not judge.
