---
id: GAP2
guid: 6dbb4dda-c772-4079-b675-7bfef31e6d49
targets: [95b1ccc7-b539-4215-9ac8-0203e3c2d298]
---

# GAP2 - The Publisher cannot create a release tag

**Current:** No KAAL operation creates a release tag on GitHub through HOSTS.

**Target:** `kaal-hosts github-app create-tag --app <app>` creates one release tag at a given commit, and does nothing else to a tag, as REQ5 states.

A declaration only: no status and no Case pointer.
