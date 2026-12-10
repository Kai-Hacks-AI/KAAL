---
id: BLK1
guid: b02cc91e-9cbf-4e22-8bf4-6b04da673a9d
---

# BLK1 - SHARES Cases GREEN on main

**Need:** Every SHARES target Case of CHG1 to CHG3 shows GREEN, succeeded and complete in the Observer report taken on main.

**Why:** The release rests on what SHARES already verifies.

**Role:** SHARES (own)

**Kind:** product

**Blocks:** CHG5

**Evidence today:** the twelve target Cases of CHG1 to CHG3 are on main: TC301 to TC312 (`aae83e46-28bc-4c3e-b8d6-d3f9945394b5`, `d1bc0005-e98c-4c74-9c0c-e89f28c4cc50`, `2380de1b-e90c-4dbf-bbf2-f761082c26be`, `1434ec89-7a40-46b2-9641-179f0df55824`, `a1e294fa-3073-476f-8b11-5f442acc08b8`, `bab697cc-1c92-4eee-b4c9-7ea857886f49`, `dff4e0a7-5dc8-4611-9d5a-6077be0b7a40`, `1ee08847-558a-4328-ad90-83e79bc1dc1e`, `c7874148-f5fa-44c4-b8cf-32a51b80352f`, `a2809f87-1ad0-4676-a047-b05c646ab834`, `1adc0772-82d1-4879-ad60-88992ea90685`, `3197f085-4738-4602-b228-60cb94d8eac2`). They are pointed at, not copied; this block only asks whether they are GREEN on main. Note TC310 binds a recorded rehearsal to the shipped Skill digest, so any change of the Skill (CHG4) must re-record RH1 first.

A need, not a solution, and nothing else: no status. Its Case (`verifies: [this guid]`) shows whether the block is open, derived from an Observer report.
