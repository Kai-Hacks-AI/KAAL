---
id: REQ3
guid: 933bd209-8214-4007-9cf5-9c04b762c35e
---

A failure upstream in a pipeline cannot be masked: a safeguard that is a pipeline fails when any stage fails, whatever the last stage returns.

**Verified by:** A pipeline whose first stage fails and last succeeds is reported with a non-zero exit code.
