---
id: BLK2
guid: a6bf093b-fc9e-4726-8c98-3aee0635af3f
---

# BLK2 - the changes conf has a format and standard:sync exists

**Need:** the CHANGES command on main judges a SYNC with `verify standard sync --base <dir> --head <dir> --main <dir> [--ancestor <dir>]` (CHG13, REQ25): PASS when every path the SYNC changes ends up exactly as on main, FAIL naming a path that does not (e.g. one that combines both sides). It is judged against main, independently of governed spaces and `changes.conf`. The `changes.conf` format is already defined on main (CHG12, REQ24).

**Verified by:** a Test Case that runs the real command from `origin/main`, not the checkout and not a document.

**Role:** consumer (this Change). Supplier: CHANGES.
