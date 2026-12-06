# ACT - Engineering CHG1: release tag immutability, delivered on its own

This retrospective covers the immutability increment of [CHG1](../../../../../../../engineering/.kaal/02-changes/CHG1/plan.md): the PLAN [#3973](https://github.com/Kai-Hacks-AI/KAAL/pull/3973), its amendments [#4029](https://github.com/Kai-Hacks-AI/KAAL/pull/4029) (creation and immutability split, TC8 covers the pattern itself) and the DO [#4045](https://github.com/Kai-Hacks-AI/KAAL/pull/4045). It answers the need of PACKAGES Ship and Confirm for a protected release tag (BLK3 of the PACKAGES publication Change).

## Liked

Splitting the standard was the right move. A GitHub bypass applies to the whole ruleset that grants it, so immutability (`update`, `deletion`, `non_fast_forward`, no bypass for anyone) became a ruleset of its own and no longer waits for the Publisher's identity. The manual rc.0 release tag can land on an already immutable namespace. The CPO's review made TC8 stronger: it now needs, per rule, an active ruleset whose include covers the policy pattern itself (`~ALL`, the pattern or a glob that subsumes it), with no exclusion and no bypass, on top of the sample tags and every package's release tag. TC8 is GREEN when it reads the ruleset source as the export and RED against the live rulesets, today.

## Learned

- Coverage of a pattern is not coverage of a few tags. Read the include as a glob and check it subsumes the policy's glob; exclusions are refused outright, because an exclusion cannot be proven disjoint.
- An export is the only honest input. The Case reads `KAAL_RULESETS_EXPORT` and says UNKNOWN without it, so GREEN needs the live state, not the source file. The source file is not evidence of enforcement.
- `.github` is not involved: rulesets are uploaded through the API, so this Change needs no installed workflow and no wire pull request. The upload is a WIRE decision of the Owner.

## Lacked

- The ruleset is not uploaded: TC8 stays RED on the live export until the WIRE (one `POST` of `publishing-immutability.json`) is done with the Owner's go.
- Creation protection (GAP1, TC1) and the authorized Publisher identity (BLK1, from HOSTS) are not delivered. TC1 and TC2 stay UNKNOWN until `github.publisher` is recorded in the policy.
- Enforcement is not proven by a Case: the controlled trial on a disposable tag is evidence after the upload. A tag that matches the pattern cannot be deleted while the ruleset is active, so the trial needs a documented disable, delete and re-enable.

## Longed For

Promote this increment, then the WIRE for the immutability ruleset, then recheck TC8 against the live export. Creation protection follows when HOSTS supplies the Publisher's identity. The old `trial-*@*` rulesets retire after the trial.

## Closed

The immutability increment is closed on its collector. CHG1 stays open for the creation ruleset. Nothing is claimed about `main` before the promotion. No ruleset was uploaded, no tag created and nothing published.
