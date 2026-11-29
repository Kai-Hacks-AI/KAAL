# C53 change

Asked by Kai through the coordinator (29 Nov): KAAL's flags file belongs to KAAL (Engineering owns it, Controls is consulted), and what guards it moves out of the package; the key is that `packages/kaal-controls` is clean before npmjs, the rest can wait. Controls' inventory of what moves: T1742 and T1743 (F239), T1744 (F240), T1745 (F241), the notes F239, F240, F241 and A215; to stay: the generic library functions (`flagState`, the flag report), the package's own CTL1 to CTL5 and the KAAL-free guards (T1124, T1125, T1724, T1727, T1728); the package Change ledger can wait until after npmjs. Controls later added T1747, T1748 and the Cases of the C184 adapter (they name engineering files and CTL36), which are not on `main` yet.

## What is true today (read from main, 29 Nov)

Scanning the package outside `00-changes` and `02-learnings` for the names KAAL owns (the paths `engineering/14-operations`, `engineering/release-management`, `engineering/lanes` and `engineering/controls`, `packages/kaal-engineering`, the real control ids of other capabilities (`release`, `change`, `testing`, `hosting`, `guard`, `core`, `hotfix`, `engineering` followed by `/CTL<n>`; the package's own `controls/CTL1` to `CTL5` stay), the real flag names `KAAL_RELEASE_*` and `KAAL_CHANGE_*`, and the names KAAL's entries use: `KAAL_FLAGS`, `KAAL_STATION`, `KAAL_CONTROL_RECORD`) finds eleven files:

| Files | What they are | Where they go |
| --- | --- | --- |
| T1742, T1743, T1744, T1745 and the notes F239, F240, F241 | the guards of KAAL's flags file: they read the file, the plain workflow sources and the real controls' records | Engineering, with new ids (below) |
| A215, F224, F227, A5 | one sentence each that names a KAAL path or lane as the example of an adopter | reworded in place to say "the adopter's instance", reviewed by Controls |

Fixtures that use made-up names (`KAAL_X_Y`, `engineering/e/…`, `demo/CTL2`) are not KAAL's and stay. The package already ships only `skills/`, so the npm artifact itself does not carry these files; the point is the package as a product and its repository checkout, which an agent reads.

## The design: three parts

1. **The guard stays, and it moves home.** The four Cases keep their assertions (a body diff shows only the id, the title's package words and the paths); they become Engineering's, with new ids, because a Case is namespaced to its capability: T1742 becomes T1830, T1743 T1831, T1744 T1832, T1745 T1833, and F239, F240, F241 become F110, F111, F112, under `packages/kaal-engineering/02-requirements`. They read the same file; only their owner changes. They were GREEN and are GREEN, so this is a move and no new behaviour.
2. **The few sentences are reworded** in A215, F224, F227 and A5 (Controls' notes) so they say where an adopter keeps its file, with KAAL named nowhere. That is wording and carries no obligation, so it is not a change of any Case. Controls reviews it.
3. **One enduring Case pins the result**: T1825, RED now, GREEN after the DO. It scans the package outside its ledger and retros for the names above and fails naming every file and name it finds. It is a guard for the product, not acceptance evidence: it stays, so a later change cannot reintroduce a KAAL name into the package unseen. It lives in Engineering, because the list of what is KAAL's is KAAL's.

## Order

- This Change is the second after the flip C52, which touches the flags file and not the package. It does not wait for npmjs and does not block the delivery work.
- T1747, T1748 and the Cases of the C184 adapter are not on `main`. When C184 reaches `main`, T1825 turns RED naming them, and a follow-up Change moves them. This PLAN does not claim them.

## Design questions, with recommendations

1. **The list of KAAL names in T1825.** Controls confirmed it on 29 Nov and asked for two more patterns, now in it: the control ids of the other capabilities and the names KAAL's entries use. It is kept as an array in the Case so Controls can extend it.
2. **Moved Cases get new ids.** Yes; T1826 to T1829 were also given to the drift PLANs of Release and Controls, so these take T1830 to T1833 (namespaced per capability); the old ids T1742 to T1745 end with the move and nothing else refers to them (checked: only their own folders and the ledger of C181 to C183, which stays).
3. **The ledger.** Recommend leaving the package's `00-changes` and `02-learnings` as they are until after npmjs, as Kai said; T1825 does not scan them.

## What this Change pins (Case, plain `.test.mjs`, RED until the DO)

- T1825: no file of `packages/kaal-controls` outside `00-changes` and `02-learnings` names a KAAL path, a real KAAL control or a real KAAL flag. It lists each offence. RED now: eleven files.

The moved Cases are not new Cases; they arrive in the DO as moves with the same assertions, GREEN before and after.

## Not in this Change

Any WIRE, swap, flip, ruleset or required check; a change to a library function, to the flag file format or to the flags file; the package ledger; T1747, T1748 and the C184 Cases; publication.

## DO (done)

On the CPO's approval of the PLAN (#3214, 29 Nov 2026).

- Moved with `git mv` into `packages/kaal-engineering/02-requirements`: F239 to F110, F240 to F111, F241 to F112 (notes), and T1742 to T1830, T1743 to T1831, T1744 to T1832, T1745 to T1833. The assertions are untouched: the diff of each Case is its header (`id`, `tests`) and nothing else. The notes changed only their ids, the Case ids they name and `serves` (now `engineering/I4`). The paths the Cases compute (`repo` from `/packages/`, the library's scripts, the flags file, the plain workflow sources) hold from the new place unchanged.
- Reworded in the package, one sentence each and no obligation: A215 and F224 (the flags file is "beside the control records", no KAAL path), F227 (the adopter's workspaces lane), A5 (the adopter's own tooling).
- T1825 was RED on the PLAN (eleven files) and is GREEN: the package names no KAAL path, real control or real flag outside its `00-changes` and `02-learnings`. It stays as the guard.
- The four moved Cases are GREEN in their new place. Package lanes: kaal-controls `observed {"GREEN":132,"RED":0,"UNKNOWN":0}; held 0; findings 0`; kaal-engineering 89 tests, 0 failed. Nothing refers to the old ids outside the ledgers of C181 to C183.
- Not here, as the PLAN says: the package ledger, T1747, T1748 and the C184 adapter Cases (Controls is amending C184 to author the KAAL-subject ones in `packages/kaal-engineering`, and holds its promotion until that lands), any WIRE, flip or ruleset.
