---
id: REQ9
guid: d96b28e6-0149-4a57-b3d9-550e42b06fbb
---

A Case may point at several targets, but only in one context and only in its own package. Why (intent), What (requirements) and Where (architecture) are different kinds of testing, and a change context (a gap or a block) is a different context again: a Case that verifies requirements verifies only requirements, a Case that verifies intent only intent, a Case that verifies architecture only architecture, and a change Case verifies only gaps or blocks. Every guid a Case verifies is an element of its own package.

**Verified by:** P9 on a package whose Case verifies a requirement and a gap together, one that verifies a requirement and an architecture element together, and one that verifies a guid of another package, each flagged, and on a conforming package, which it accepts.
