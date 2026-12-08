---
id: GAP2
guid: cdb00c0f-8aa0-42e6-94aa-ce683b87dd71
targets: [e8480b11-fbd2-4e96-9cba-a5eaf55697c0, fdfc7e2e-87f3-4540-8df2-79d492b58861]
---

# GAP2 - HOSTS is not a dependency of BOOTS

**Current:** the BOOTS manifest depends on `@kaihacksai/kaal-shares` only.

**Target:** the manifest depends on `@kaihacksai/kaal-hosts` by the plain version npmjs serves and lists it in `bundleDependencies`, as SHARES is, so that Pick places it inside the Skill (PACKAGES distribution standard) and the Skill works when copied alone. The lockfile resolves it from npmjs, not from a `file:` spec or a vendored tarball (Owner, 7 Dec: an ordinary dependency, no staged route).

A declaration only: no status and no Case pointer.
