# ACT - PACKAGES declares its own consumer AGENTS.md (CHG34)

This retrospective covers the PLAN [#5094](https://github.com/Kai-Hacks-AI/KAAL/pull/5094) and the DO [#5127](https://github.com/Kai-Hacks-AI/KAAL/pull/5127), on the collector `kaal/engineering/kaal-packages-chg34`.

## Liked

PACKAGES now follows the standard it owns. Pick on PACKAGES itself used to report that its delivered `AGENTS.md` was the development file copied through; the consumer file at `13-source/agents/AGENTS.md` is declared in `kaalBuild.agents`, and Pick reports no advisory. The CPO's review turned a declaration check into the proof that matters: the enduring Case T21 (TC89) picks and packs PACKAGES itself and shows that the tarball's `AGENTS.md` equals the declared file byte for byte, differs from the development file, and is covered by the receipt. The consumer file names the five commands, how to read a result and UNKNOWN, and the authorization boundary, and says nothing about the development repository.

## Learned

- Prove the artifact, not the declaration. TC83 (the gap Case) reads the manifest and the file; only TC89 shows what the tarball delivers. The first draft of TC89 packed with the TypeScript source command and failed on the tool tarball check, because Pack runs from the built command of the Pick output; the Case now follows what the standard says.
- A worktree needs a real `node_modules` for the suite, not a symlink (Pick refuses links by design).
- The whole suite ran 126 Cases: 125 passed, 0 failed, 0 skipped, and 1 is reported as UNKNOWN, not passed. That one is TC78, the CHG26 block Case for Engineering CHG48; a run without an Observer report says "UNKNOWN: no Observer report supplied". It is a to-do result by design.

## Lacked

- The readiness record (CHG32) row `consumer AGENTS.md` is written by CHG32's DO from the manifest as it stands then.
- The CPO reminded that the no-bundle prerequisite remains for release; that is CHG36, not this Change.

## Longed For

The record (CHG32), published dependencies (CHG36), the release tag precondition (CHG35), then the evaluation and the independent consumer demonstration, each its own decision.

## Closed

The Change is closed on its collector. Nothing is claimed about `main`. No Pick or Pack for release, tag, publication, WIRE, ruleset or permission change was done or authorized, and no other package was changed.
