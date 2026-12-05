# ACT - PACKAGES owns one package version identity

This retrospective covers [PACKAGES C9](../../../../../../../packages/kaal-packages/02-changes/C9/plan.md): the PLAN [#3956](https://github.com/Kai-Hacks-AI/KAAL/pull/3956), the collector SYNC [#3962](https://github.com/Kai-Hacks-AI/KAAL/pull/3962), the amendments [#3966](https://github.com/Kai-Hacks-AI/KAAL/pull/3966), [#3969](https://github.com/Kai-Hacks-AI/KAAL/pull/3969) and [#3976](https://github.com/Kai-Hacks-AI/KAAL/pull/3976), and the DO [#3967](https://github.com/Kai-Hacks-AI/KAAL/pull/3967). It answers the identity need of BOOTS C5 (BLK1 #3944) and gives GUIDES the digest to record beside an evaluated Skill.

## Liked

Pick reports one identity, `{ version, digest }`, Pack carries it unchanged and the installed package states it in a plain `identity.json` at its root that BOOTS can read without running PACKAGES. The version comes from the manifest, else the Git tag of this package, else `0.0.0`. The digest is the content digest of the shipped files, so equal content has an equal identity and changed content differs under the same SemVer. The CPO's two reviews made the Cases sharper than the PLAN: strict SemVer validity, a deterministic tag choice (own tag over generic, highest valid SemVer) and a negative Case that Pack refuses a contradictory `identity.json` even when its per-file integrity is consistent. That Case is RED on the earlier Pack and GREEN on the fix.

## Learned

- A requirement that adds a file to every package changes every requirement Case that lists a Pick's contents. T1 and T8 needed the amendment the moment REQ11 landed, so look for them when a requirement adds shipped content.
- A review that asks for new Cases goes through a narrow PLAN amendment first, then the code. Three amendments in a row were cheap because each was one Case and one paragraph.
- A fixture helper that treats an empty version as absent hid the empty-version case. A Case that never reaches the input it names passes by accident.
- Updating a SYNC branch to its collector adds a merge commit that Branching rejects. Rebuild the SYNC on the new tip instead.

## Lacked

The release tag agreement ([REQ12](../../../../../../../packages/kaal-packages/11-requirements/req12.md)) and retention of the evaluated content ([REQ13](../../../../../../../packages/kaal-packages/11-requirements/req13.md)) have no Case and read UNKNOWN. How a development state differs from a release, and which side enforces the tag, remain CTO decisions. Nothing has consumed the identity yet.

## Longed For

Promote C9, then let BOOTS preserve the identity at installation and GUIDES record it with an eval run. Then Ship and Confirm (CHG8) carry the same name, version and integrity, and the release tag agreement can get its Case.

## Closed

The Change is closed on its collector. Nothing is claimed about `main` before the promotion. No npmjs publication, ruleset or WIRE was done.
