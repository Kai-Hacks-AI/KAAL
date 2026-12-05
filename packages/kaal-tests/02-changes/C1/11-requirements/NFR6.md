---
id: NFR6
guid: b8d87d73-3604-46a0-a57b-e7109ea33090
---

Source and Cases use erasable TypeScript syntax only (no enums, namespaces or parameter properties), so Node >=24 runs them directly.

**Verified by:** A unit test scans `13-source` and the Cases for non-erasable syntax.
