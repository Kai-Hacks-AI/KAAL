---
id: G8
guid: 9eb9585c-d96d-4709-aae6-a20f3cef245f
targets: [d96b28e6-0149-4a57-b3d9-550e42b06fbb]
---

# G8 - a Case may mix contexts and packages

**Current:** nothing checks that a Case stays in one context and one package, and REQ3, REQ6 and the planning reference allowed a shared Case to verify a requirement and a block together.

**Target:** a check flags a Case that verifies targets of more than one context or of another package (REQ9, P9), and the reference states the rule.

A declaration only: no status and no Case pointer.
