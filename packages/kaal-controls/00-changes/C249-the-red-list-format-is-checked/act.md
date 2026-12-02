# C249 act

A 4L retrospective of the Change, from the viewpoint of the agent that carried it. It closes C249 in the collector. The Change's own `planned-red.json` is empty, as the ACT requires. What `main` teaches can only be recorded after the promotion, and is not claimed here.

## Liked

The reader stayed small because F258 had already stated the format: the function only answers whether a document is that format, and a list of another name is UNKNOWN with the schema named. That one rule is what let Change and Engineering keep their old and new schema names side by side without a conversion step. Four owners (Intent, Change, Engineering, Controls) answered a direct question within minutes, and each answer fitted in one sentence of the PLAN.

## Learned

- **Look at the collectors, not only at `main`.** The first scan of the repository found no red-list requirement because C242 and F258 sat on a collector. F260 was first drafted as the statement of the format and partly repeated F258. The CPO review and the merge of main made it a check of F258's format instead. A trace judgement made from `main` alone misses what is in flight.
- **Whitespace is a value too.** The first reader accepted `"   "` as an id and a reference. The CPO review of the DO caught it. A "non-empty string" in a requirement needs the whitespace case written next to it.
- **A Change that merges main cannot be a Change.** Merging main into my PR branch to follow C242 made the PR carry 297 files and fail Branching, Change Isolation and Triggers. The collector held no work of its own, so no SYNC was possible either. The fix was a fresh collector cut at main's tip and a rebuilt branch. Rebuilding cost about an hour of checks that had read the old base.
- **A retarget does not re-read the base in checks.** A check keeps the target of the event that started it. Only a real push gets the new base read.

## Ordering slip (recorded as it happened)

The CPO's review of the DO (#3703) asked for whitespace-only values to be UNKNOWN, with Cases. Kai's rule is that a Case or requirement changed during a DO needs a narrow PLAN amendment first. I first put the change into the DO, because the review asked for it there, and was told afterwards to split it. I raised the amendment (#3738), but both PRs had auto-merge armed and the DO, once approved, landed first. It already carried the same F260, T1990 and C249 wording, so the collector content equals what the amendment would have given, and I closed #3738 as superseded. The rule was still broken in order: the requirement and Case changed in the DO before any amendment landed. The slip had two causes, both mine: I armed auto-merge on the DO before the split was asked, and I did not disarm it when the split was asked.

## Lacked

- Nothing composes the lists yet. Engineering's F266 does not cite F260, and Change still writes `kaal-change/planned-red@1` until its PLAN (C318, #3700) merges. This Change's own `planned-red.json` used that old name while it was in flight.
- The reader has no command for an agent to run on a list. It was left out on purpose, and nothing needed it.

## Longed For

- A requirements check as a Controls ratchet: an F-file without `serves:` or without a Case fails, and the existing gaps (11 and 24 found by a scan of `main` on 30 Nov) can only shrink. This is a proposal for the owner to take as a PLAN of its own. It is not part of this Change.
- A rule that two PRs of one Change cannot both have auto-merge armed, so an amendment cannot be overtaken by its DO.
