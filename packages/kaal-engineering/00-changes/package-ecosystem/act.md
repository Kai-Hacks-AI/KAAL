# ACT - KAAL TESTS

This retrospective closes the local TESTS CHECK for `@kaihacksai/kaal-tests@0.0.1-rc.0`. The [merged CHECK](https://github.com/Kai-Hacks-AI/KAAL/pull/3803) extends the [clean-consumer rehearsal](../../20-learning/rehearsals/RH1.md). The [npm release plan](release-plan.md) still requires verification through delivery.

## Liked

The MIT-licensed candidate installed offline in a fresh Engineering fixture. On Node 24, `init` deployed the skill, the fixture's agent instructions led to it, and the skill ran one consumer-provided test successfully.

## Learned

The independent Node 22 rebuild reproduced the same TESTS Pick digest and Pack tarball with both PACKAGES candidates. The original Node 24 rehearsal identifies the PACKAGES pull request, and the exact installed PACKAGES revision remains unconfirmed. Carry a follow-up to PACKAGES to record the tool revision used for Pick and Pack alongside the output digest in future rehearsals.

## Lacked

| Observation | Outcome | Evidence still needed |
| --- | --- | --- |
| Discover the deployed skill in the real Engineering checkout | UNKNOWN | Exercise discovery from the actual checkout's agent instructions. The rehearsal used a fixture-supplied link. |
| Deliver and confirm the first npmjs release under `next` | UNKNOWN | Verify the tarball packed from the promoted commit and confirm its integrity and installation from npmjs after authorized delivery. |

## Longed For

After promotion, record the promoted commit and the integrity of the exact tarball verified for delivery. Ship depends on confirmation of release-tag protections through the trial and the other Ship prerequisites. After authorized delivery, verify registry integrity, the `next` tag and a fresh consumer installation.
