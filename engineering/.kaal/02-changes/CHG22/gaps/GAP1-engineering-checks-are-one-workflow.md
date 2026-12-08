---
id: GAP1
guid: c8501700-f60c-4106-8416-87012be679c8
---

# GAP1 - Engineering's code and dependency checks are two differently named workflows

**Current (main):** `CodeQL` and `Dependency Review` are two workflows outside the KAAL naming, and CodeQL also runs on every push to `kaal/**`, so a pull request from a collector branch is analysed twice.

**Target:** one workflow `KAAL Engineering` with `analyze code (<language>)` jobs and one `check dependencies` job whose summary lists Vulnerabilities, Licenses, Packages and OpenSSF, pushing on `main` only.

A declaration only: no status and no Case pointer.
