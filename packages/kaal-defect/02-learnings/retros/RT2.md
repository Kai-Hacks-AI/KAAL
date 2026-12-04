---
id: defect/RT2
format: 4L
reflects: [defect/C2]
---
Account of: I am the defect thread. I wrote the PLAN of C2, its renumbering and two wording amendments, the DO, the PLAN amendment for the fail-closed Cases and this retro of my own collector. This is my account only: I have not asked the CPO, Controls, Engineering or Core what they lacked.

## Liked
- subject: a new Case run RED against the real script before the fix, and GREEN on a throwaway copy that holds it
  keeps: T1248 and T1249 failed against the first DO exactly where the CPO pointed (a missing schema, a JSON null list that exited 0), so the PLAN amendment (#3448) showed the gap and the fix closed it.

## Learned
- subject: the red lists of every kind share one file format and one schema name
  source: Engineering's C65 (#3436) sets the file as `{ schema, entries: [{ id, reference }] }` with the kind given by the file's name and place, and Kai settled the name `kaal-controls/red-list@1`, a plain string with no dependency on Controls.
- subject: a gap number is per capability but reads as one number
  source: Core's id check of #3430 found `G148` already used by Engineering branches, so the gap became `defect/G115` and the PLAN names ids with the capability.

## Lacked
- subject: a standing question, asked of every script that reads a handed-over file, of what each wrong whole-file shape does (null, an empty list, a wrong schema) and whether it can exit 0
  decision-point: writing T1246, which covered a bad entry and a text that is not JSON but not a JSON `null`.
  cost: one CPO review round and one PLAN amendment (#3448) before the DO could merge.
  findable: yes
  address: AGENTS.md
- subject: the shared file format of the red lists, known before the PLAN
  decision-point: choosing `[{ defect, case }]` for the accept list in the PLAN.
  cost: one PLAN edit for the place of the list and one for the format, and a rewrite of two Cases and the draft script.
  findable: no
  address: Skill

## Longed For
- subject: a free-id check that reads every remote ref before a PLAN is raised
  worked-anyway: Core ran it by hand after the PLAN was up and found the one clash.

Decisions: none made, the owner decides.
