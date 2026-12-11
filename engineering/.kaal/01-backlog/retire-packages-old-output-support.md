---
id: BKL-packages-old-output
guid: 0c0e3a9e-6a4f-4d0b-9d52-6d2c8f0b7a11
---

# Retire the old PACKAGES output interface from packages-tool.sh

Owner decision (12-11, on CHG48 DO #4917): the compatibility of CHG48 is temporary and exists solely for the internal migration. Remove the support for the bare Pick/Pack report from `packages-tool.sh` and migrate the Engineering consumers (`pick-line.sh`, the workflows that read `.handoff`) to read the common SHARES result contract (`kaal-shares/result@1`, `.detail.report`) directly, before PACKAGES rc.0. This is a release prerequisite for PACKAGES rc.0, not an indefinite compatibility commitment.

Verified by: a Change Test Case that the script prints exactly what PACKAGES emits, and that no Engineering reader expects the bare shape.
