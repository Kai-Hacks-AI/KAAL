---
id: GAP2
guid: 0e11c30a-8b31-45b2-9008-a38a0f8c2026
targets: [9011d41c-5e54-441a-b9e1-373efdb0f5ac]
---

# GAP2 - Ship stages the packed tarball through HOSTS

**Current:** Ship delivers to a local folder only and refuses any other delivery mechanism.

**Target:** With a policy whose mechanism is `npmjs`, `ship <pack.json> --registry <url> --dist-tag <tag> --authorization <file> --policy <file> --protection <file>` stages exactly the file the Pack receipt names through HOSTS, after every existing gate: the authorization binds the package, version, integrity, registry and dist-tag, the policy names the registry and its protections, the protection evidence shows them, and the tarball still has the receipt's integrity. There is no default dist-tag and no direct publish: a policy that asks for an immediate release of `npmjs` is refused. What HOSTS and npm answer decides the result: staged is PASS, a refusal by npm is FAIL, an npm that cannot be run or is too old is UNKNOWN.

A declaration only: no status and no Case pointer.
