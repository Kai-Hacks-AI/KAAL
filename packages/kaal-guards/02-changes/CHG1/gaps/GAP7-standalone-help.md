---
id: GAP7
guid: 0855f617-bcda-4ec9-872e-a7c3423f59de
targets: [75c7092b-311b-4bad-90af-9367215a5e7b]
---

# GAP7 - standalone help

**Targets:** REQ7

**Current (main):** No `kaal-guards` package exists. The legacy `kaal-guard` enforces through its own configuration and cannot answer these questions from files.

**Target:** `kaal-guards help` (also `-h`, `--help` and no arguments) prints plain-text help, mandatory and standalone: it needs no declaration and no other KAAL package, works from an empty folder, names the commands and the declaration, and says that GUARDS reports facts without interpreting them. It exits with the exit code the SHARES library gives for PASS.
