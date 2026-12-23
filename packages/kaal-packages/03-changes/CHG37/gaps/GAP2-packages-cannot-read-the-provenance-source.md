---
id: GAP2
guid: d512ab1c-3a6c-4324-95bf-8d3f64b48cde
targets: [ec4004a0-586c-4cbe-bfc8-65e8863e0e96]
---

# GAP2 - through PACKAGES, the provenance source cannot be observed

**Current.** The HOSTS that PACKAGES installs has `observeProvenance` without `source`, so no consumer can read P, the commit a provenance statement names. That includes Ship and Confirm, and Engineering's publishing workflow, which imports HOSTS from `packages/kaal-packages`. As a result, the publishing workflow's relation step is UNKNOWN by construction.

**Target.** Through PACKAGES' installed HOSTS, `observeProvenance` states the source a bound SLSA provenance names: its address and commit. The evidence is HOSTS' own: its fake registry and its recorded sigstore@2.3.1 attestations. PACKAGES gains no provenance parsing or verification, and no dependency for it. Authenticity remains the caller's verifier (CHG30 amendment 2), so without one it is not established.

Origin: as GAP1. A declaration only: no status and no Case pointer.
