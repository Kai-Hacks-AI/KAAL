---
id: GAP2
guid: 4ea26255-287d-48f2-b366-48c14bfb6f79
targets: [16daaf06-46aa-4b74-8125-46ba0045796f]
---

# GAP2 - A KAAL dependency resolves to a vendored tarball

**Current:** the lockfile resolves `@kaihacksai/kaal-shares` to `file:vendor/kaihacksai-kaal-shares-0.0.1-rc.0.tgz`, a local tarball.

**Target:** every KAAL dependency resolves to the npmjs registry at the declared version, as REQ20 says, and `vendor/` is gone.

A declaration only: no status and no Case pointer.
