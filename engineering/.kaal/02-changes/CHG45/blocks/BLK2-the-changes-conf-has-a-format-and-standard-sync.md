---
id: BLK2
guid: a6bf093b-fc9e-4726-8c98-3aee0635af3f
---

# BLK2 - the changes conf has a format and standard:sync exists

**Need:** the CHANGES command on main judges a SYNC with `verify standard sync --base <dir> --head <dir>` (PASS for a copy of main into a space whose `changes.conf` lists `standard:sync`, FAIL outside it). The `changes.conf` format is already defined on main (CHG12, REQ24).

**Verified by:** a Test Case that runs the real command from `origin/main`, not the checkout and not a document.

**Role:** consumer (this Change). Supplier: CHANGES.
