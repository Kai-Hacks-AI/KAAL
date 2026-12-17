---
id: GAP3
guid: e882a758-03b7-4aa3-9a94-e6111f16564c
---

# GAP3 - the judge finds the shape

**Current (main):** the judge reports a conf finding and items 2, 8, 9 and 11 for `kaal-hosts.yml`.

**Target:** run in a root that holds the standard, the source `kaal-hosts.yml` installed as it is and the conf source installed as `.github/.kaal/config/hosts.conf`, the judge reports no `conf-missing` and no finding of items 2, 3, 4, 6, 7, 8 or 9 for HOSTS. Item 11 stays the one open finding (its own Change). The names `prepare hosts`, `verify OS (Linux)`, `verify OS (Windows)`, `verify OS (macOS)` and `verify GitHub (fake)` are still present, and no required check name is among the renamed rows.
