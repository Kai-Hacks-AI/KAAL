---
id: BLK6
guid: 57125a0b-ecb5-4d42-b9be-dcd419dac840
from: Engineering
---

# BLK6 - engineering observe

**Need:** A place in CI that observes every Case of the open Changes and hands the complete report, with the Change folders, to the planned-RED check as the `KAAL tests` gate. This is a WIRE and needs Kai's go.

**Why:** Without a complete observation of the Changes' Cases the check can only say UNKNOWN.

**The need, stated precisely:** CI runs the Observer over the Cases of the open Changes and over the rest of the package, and supplies the report and the folders to `kaal-controls check`. Composition and interpretation are Engineering's choice.

A block only declares the need. It carries no status and no evidence: a Case that `verifies` this guid provides the evidence.
