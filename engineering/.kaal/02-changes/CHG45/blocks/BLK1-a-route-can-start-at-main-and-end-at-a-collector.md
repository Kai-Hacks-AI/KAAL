---
id: BLK1
guid: d393e7f7-7c69-4acb-b4be-c85c561f9207
---

# BLK1 - a route can start at main and end at a collector

**Need:** `kaal-releases route` reads a `release.conf` that holds the route `main -> kaal/**` beside `any -> wire/* -> main`, judges a delivery from `main` into a `kaal/` branch as fitting, and refuses any other source into `kaal/**` for a governed path.

**Verified by:** a Test Case that runs the real command.

**Role:** consumer (this Change). Supplier: RELEASES.
