# ACT - The release tag can be verified against an expected source commit (CHG35, standalone check)

This retrospective covers the PLAN [#5101](https://github.com/Kai-Hacks-AI/KAAL/pull/5101), its amendment [#5168](https://github.com/Kai-Hacks-AI/KAAL/pull/5168) and the DO [#5237](https://github.com/Kai-Hacks-AI/KAAL/pull/5237), on the collector `kaal/engineering/kaal-packages-chg35`. It closes the standalone check only. The Ship tag gate (GAP1, REQ34, TC85) is **not** delivered and stays held.

## Liked

The Owner's separation held: PACKAGES verifies correspondence, Engineering supplies the context and runs it, PLANS reads the outcome. `kaal-packages verify package tag <repository> <name@version> --commit <M> --remote <repository of record>` reads the tags of the repository of record and answers PASS (lightweight or annotated tag resolves to M), FAIL (that read shows no tag, or another commit, with the expected and the observed commit in the result) or UNKNOWN (no repository of record named, or it cannot be read). It creates no tag, takes no authorization and says nothing about whether M was authorized. The CPO's correction mattered: authority is stated, never inferred, so a clone, a clone with its remote configuration removed, or a repository with no remote can no longer produce a false PASS or a false FAIL. The enduring Case T23 (TC92) verifies REQ36 with the isolated incomplete-clone Case.

## Learned

- The first draft treated a repository with no remote as its own authority; the CPO's review showed that the absence of a remote establishes nothing. The Case for it is the isolated one the CPO asked for.
- A SYNC replaces `requirements.md` with main's copy and drops rows; REQ34 was restored by the amendment's base merge (REQ31 to REQ34 and REQ36 indexed).
- `observe engineering standard` is red on PRs of this collector because the gap Case TC85 is RED by design; it is not a required check. The whole suite ran 174 Cases: 169 passed, 4 failed (exactly TC85), and 1 is reported as UNKNOWN, not passed (TC78, no Observer report supplied).
- HOSTS offers no read of remote tags today; the check reads git itself, as `bind` does, and says so in its source.

## Lacked

- The Ship tag gate: BLK1 (Engineering's tag-protection observation, CHG62) and BLK2 (the pre-publication provenance relationship) are still open. TC85 now also passes `--remote`, so Ship will use the same rule and the same function.
- Nothing runs the check yet at a lifecycle gate: that is Engineering's composition, and any WIRE needs the Owner's go.

## Longed For

Engineering runs `verify package tag` at the right gate, PLANS reads its outcome for readiness, and the Ship gate reuses the same function once its blocks are met.

## Closed

The standalone check is closed on its collector. Nothing is claimed about `main`. No tag was created, and no Pick or Pack for release, evaluation, publication, WIRE, ruleset or permission change was done or authorized.
