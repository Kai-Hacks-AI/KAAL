---
id: GAP2
guid: 0b44f303-2a48-4309-b5b0-865698343fd2
---

# GAP2 - The trust material is not pinned, versioned or bounded in time

**Current (main):** Engineering holds no trust material. The `sigstore` package this PLAN first named would fetch the Sigstore trust root through TUF at run time.

**Target:** the Sigstore trusted root and npm's registry keys are pinned in the verifier folder (`trust/`), with a versioned manifest. For each file, the manifest records its source and its SHA-256 (Foundation). It also records the retrieval date, the authoritative expiries read with the material, and an expiry:
- the expiry is at most 90 days after retrieval, and never later than an authoritative expiry;
- a refresh is due once 30 days or fewer remain.

Material that is expired, missing or altered, or whose manifest breaks these rules, makes the verifier refuse to judge (UNKNOWN). So does material whose retrieval date is still in the future, which therefore cannot extend its window.

**Review of #5290:** the acquisition is authenticated, not declared:
- The TUF metadata used, from a recorded bootstrap root on, and an acquisition record are kept with the snapshot and pinned by the manifest.
- An offline check replays the root chain, the signature thresholds and freshness at acquisition. It also binds the SHA-256 and length that TUF signed for each target to the pinned files, and derives the expiries from the signed metadata.
- This holds for the first acquisition and for every refresh. A durable Case runs the check in CI.
- The bootstrap root and any key rotation are the reviewer's.

No trust fetcher runs at run time. The status (days remaining, refresh due, expired) needs no install, and both publishing jobs report it as information.

A declaration only: no status and no Test Case pointer.
