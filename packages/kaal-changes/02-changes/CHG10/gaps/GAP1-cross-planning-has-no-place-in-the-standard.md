---
id: GAP1
guid: c47a255a-d7bd-41a7-ac5e-0b8999b8056f
targets: [6187fb48-afd7-4f87-8313-f7fa53eddce6]
---

# GAP1 - Cross planning has no place in the standard

**Current (main):** a Test Case that names a guid outside its package is neither allowed nor reported, and a consumer cannot say which Change of a supplier a Block waits on.

**Target:** a plan Test Case beside a Block names the supplier's Change by its guid, any other Test Case stays inside its package, and the check reports every foreign guid.

**Blocked by:** nothing
