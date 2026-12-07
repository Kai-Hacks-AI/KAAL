---
id: GAP1
guid: d8e3c8c6-d895-48b1-9cfe-63840a4f4ab8
---

# GAP1 - CI does not run the Cases of kaal-hosts on every operating system

**Current (main):** The `KAAL tests` check verifies the packages a pull request touches on one Linux runner. The OS evidence of the host boundary comes from the legacy `Hosting (Windows|Linux|macOS)` jobs in `ci.yml`, which run the legacy `kaal-hosting` package and not the Cases of `kaal-hosts`.

**Target:** One workflow source runs `kaal-tests verify packages/kaal-hosts` once on each of Linux, Windows and macOS. Each run is its own check, `KAAL tests - hosts (<OS>)`, and keeps its Observer report with the run.

A declaration only: no status and no Case pointer.
