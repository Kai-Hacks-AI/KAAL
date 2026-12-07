---
id: BLK1
guid: 97781785-ba10-4fb6-bf91-c0b0a1e3b46b
---

# BLK1 - a declared build can carry a Skill that holds all the TypeScript

**Need:** A declared build whose only TypeScript sits inside the declared Skill folder yields a receipt and a built package whose `skills/<name>/` holds the compiled JavaScript beside its sources. Today the project compile must emit JavaScript, and a Skill folder that already exists in the output is refused.

**From:** PACKAGES (declared build, REQ10; CHG18).
