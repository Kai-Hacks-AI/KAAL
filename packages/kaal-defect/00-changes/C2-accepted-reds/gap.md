# C2 gap

| Gap | Target artefact | Baseline | Gap |
| --- | --- | --- | --- |
| defect/G115 | I2, F5 | `main`: a RED Case that points at a recorded Defect is known, but nothing says that the red is accepted on main for now, so the red ratchet has nothing to read and a parked `.red.mjs` Defect Case is never observed | no accept list, no check that an accepted entry is valid, and no rule that a pointer alone accepts nothing |
| defect/G117 | I2, F5, A2 | this collector: the accept check says `accepted`, so Defect appears to accept a red, and the accept flag has no refusal | Known RED is a list of Cases that point at Defects with the observed outcome authoritative; acceptance is Controls'. The words, the flag and the Skill reference say otherwise |
