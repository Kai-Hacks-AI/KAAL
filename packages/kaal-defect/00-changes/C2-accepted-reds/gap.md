# C2 gap

| Gap | Target artefact | Baseline | Gap |
| --- | --- | --- | --- |
| defect/G148 | I2, F5 | `main`: a RED Case that points at a recorded Defect is known, but nothing says that the red is accepted on main for now, so the red ratchet has nothing to read and a parked `.red.mjs` Defect Case is never observed | no accept list, no check that an accepted entry is valid, and no rule that a pointer alone accepts nothing |
