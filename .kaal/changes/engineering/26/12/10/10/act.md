# ACT - Engineering CHG42: the route row's header says what the row now is

This retrospective covers [CHG42](../../../../../../../engineering/.kaal/02-changes/CHG42/plan.md): PLAN [#4823](https://github.com/Kai-Hacks-AI/KAAL/pull/4823) and DO [#4830](https://github.com/Kai-Hacks-AI/KAAL/pull/4830). The header of the workflow source `kaal-releases.yml` no longer says the `route` row is "quiet and not required". It now says that the default-branch ruleset requires `route` (an Owner decision, not made by the file), that a pass is one quiet line, a refusal names the paths, and UNKNOWN or a row that cannot run blocks the merge. TC627 went from RED 2 of 3 to GREEN 3 of 3. Only a comment changed: no executable line, no behaviour. The copy in `.github/workflows/kaal-releases.yml` still carries the old sentence; correcting it is a WIRE and needs the Owner's own go.

## Liked

- A one-sentence Change needed one Case on the sentence's facts and nothing more; the CPO approved it as comment-only.

## Learned

- A comment that states a protection goes stale the moment the protection changes; the ruleset step should name the comments it makes false.

## Lacked

- Nothing found.

## Longed For

The WIRE of the corrected source (separate Owner go), after the promotion.

## Closed

The Change is closed on its collector. Nothing is claimed about `main` before the promotion.
