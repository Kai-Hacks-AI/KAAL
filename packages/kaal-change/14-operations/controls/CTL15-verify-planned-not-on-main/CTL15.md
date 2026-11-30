---
id: change/CTL15
title: verify Planned Not On Main
description: It reveals when a planned-red list with entries is headed for the default branch.
type: detective
status: designed
has: [change/I41]
evidence: [fixture:2]
---
# change/CTL15 verify Planned Not On Main

A detective control, advisory. For the planned-red list of a Change (`<change folder>/planned-red.json`, in the one shared format of every `<kind>-red.json`: `{ schema, entries: [ { id, reference } ] }`, or a file that does not exist) and its target (`default` or `collector`), it says PASS (a collector may hold entries; on the default branch the list is empty or the file is absent), FAIL naming each `planned-on-main` entry, sorted, or UNKNOWN with its cause (a target not given or not known, a list that is not given, without a schema string or an entries list, an entry without id and reference, an id twice), never a pass. It checks the shape only and reads no value of `schema`: its owner judges that. An empty file on the default branch is the stated fact that the Change declared no planned red, and is not a finding. It gates nothing.

Judge: `lib/planned-on-main.mjs` (`judgePlannedOnMain`). The entry and the facts belong to Engineering's composition; this record declares no entry and no flag.
