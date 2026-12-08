# ACT - GUIDES CHG3, GUIDES follows the shared command contract

This retrospective closes CHG3 of `@kaihacksai/kaal-guides@0.0.1-rc.0`: the PLAN [#4213](https://github.com/Kai-Hacks-AI/KAAL/pull/4213), its amendments [#4232](https://github.com/Kai-Hacks-AI/KAAL/pull/4232) and [#4241](https://github.com/Kai-Hacks-AI/KAAL/pull/4241), and the DO [#4240](https://github.com/Kai-Hacks-AI/KAAL/pull/4240). Nothing is published and nothing is claimed about main before the promotion. Evidence stays in the Cases and in the DO record, not in this file.

## Liked

SHARES owning the mapping made the Change small: GUIDES asks `kaal-shares check --exit` whether a command conforms and keeps only its own expectations (PASS, FAIL, ERROR for misuse). The CPO's reviews each named one point, so each round was a short, narrow amendment. Separating "execution ERROR" from "observation UNKNOWN" gave Cases that cannot silently turn missing evidence into GREEN or RED.

## Learned

A Case written against an assumed report shape is wrong until it has met a real report: TC11 assumed an array of outcomes and had to be amended once the Observer was actually run. A Case that needs an external tool must say so, because the CI runner had no validator and read RED where the truth was UNKNOWN. A rule that held up: a RED already established must not be masked by missing evidence from another supplier Case. Arming auto-merge with `-f merge_method=squash` was reported as `merge`; a JSON body armed squash.

## Lacked

| Observation | Outcome | Evidence still needed |
| --- | --- | --- |
| The CI job shows TC7 and TC11 GREEN | UNKNOWN | The runner has no `agentskills` validator and passes no supplier Observer reports; both are a WIRE and need the Owner's go. |
| The Skill's paired eval still holds after the SKILL.md edit | UNKNOWN | A Skill edit changes the Skill digest; the C1 rehearsal evidence belongs to the earlier digest and needs a new run. |
| A Skill copied out of the package keeps working | UNKNOWN | The bundled SHARES stays with the package; placement belongs to the LASER work (C2 and BOOTS). |
| `references/evaluating-skills.md` reflects the shared contract | UNKNOWN | C2 rewrites it. |
| The release PLAN for GUIDES 0.0.1-rc.0 | UNKNOWN | Not raised yet. |

## Longed For

Promotion of the collector to main (after main is synced in), SHARES type declarations, and supplier Observer reports delivered by the CI job.
