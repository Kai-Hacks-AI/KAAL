---
id: GAP1
guid: 5c0121bd-f1c8-47cf-a578-507eb4bf3a01
targets: [5c25d821-b4a1-44dd-bb0a-2c3fa19e314b]
---

# GAP1 - supplied

**Targets:** REQ1

**Current (main):** CONTROLS has no planned-RED check; its legacy red-ratchet takes a hand-kept list.

**Target:** The planned RED is supplied as data, never kept by hand in CONTROLS. The rule is `check debt` of kind `planned` and carries `planned`, a plain list of Case guids whose RED is allowed. CONTROLS reads no CHANGES, PLANS or TESTS layout: the consumer (Engineering) assembles the list from the open Changes' gaps, blocks and targets. A RED Case that the list does not name is an unrecorded RED. Consumer obligation: the consumer derives `planned` from the open Changes' gaps, blocks and targets, never from an arbitrary exception list, and a Case stops being eligible when its Change closes. The obligation is the consumer's (Engineering's integration of `check debt`), documented in the command's help and Skill and not judged by CONTROLS.
