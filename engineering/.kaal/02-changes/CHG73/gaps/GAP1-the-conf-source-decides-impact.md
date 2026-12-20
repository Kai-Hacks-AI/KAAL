---
id: GAP1
guid: ef3a64f4-fd8b-45e9-b8cb-84def58729ce
---

# GAP1 - the conf source decides impact

**Current (main):** there is no conf for HOSTS; impact is a path filter inside the workflow.

**Target:** `engineering/13-source/github/config/hosts.github.conf` exists, starts with a `Source of .github/.kaal/config/hosts.conf` line, and `impact.sh --capability hosts` reads it as `key = value` lines (installed at `.github/.kaal/config/hosts.conf` of a fixture main). A changed path under `.github/` is then an impact of HOSTS; a path no conf covers is not.
