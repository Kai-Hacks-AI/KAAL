---
id: changes/RR
guid: 5f3e0a6e-2b52-4a6d-8f6c-0d3b7c9c4e21
---

# kaal-changes: release readiness for 0.0.1-rc.0

A living record, not a plan and not a status. It declares no delivery status of its own: what is delivered is derived from evidence, and this record points to where that evidence is. Shared gates are referenced, not repeated.

**Next version:** `0.0.1-rc.0`, as declared in `package.json`.

## Where the status is derived

- The delivery of each Change: `kaal-changes list --package <package> --report <Observer report>`, which derives `delivered` per Change from the Observer report passed in and declares nothing.
- The Test Cases of the package: its Observer reports, from the Test Cases beside their targets and the one self-check Test Case the Skill ships (`kaal-changes verify self`).
- The release itself: the release record of the release capability, which the `release` pointer of a Change names. CHANGES never resolves it.

## Gates referenced

Packing and shipping (PACKAGES), release tag protection (Engineering), CI evidence, and the Owner's publish go. None is repeated here.

## Known debt

SHARES has no result kind for a pure observation. `kaal-changes list` uses a completed result of kind `judgement`, which has no outcome and exits 0, with a conclusion that only counts what was listed. This is temporary and is SHARES product debt: an observation result kind is SHARES' to define, and `list` moves to it when it exists.

