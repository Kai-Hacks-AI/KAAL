---
id: REQ7
guid: d28e5d1b-8806-4915-a122-e376f8f3505b
---

The protected subject is independent of the station. A declaration names a subject and its safeguards, never a station; the same `protect <subject>` runs the same safeguards and gives the same report whether called from a Git hook, CI or cron, and the report names no station.

**Verified by:** the same tree protected with and without a station hint in the environment gives equal reports, and the declaration schema has no station field.
