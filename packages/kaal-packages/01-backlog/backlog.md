# Backlog

Held items. None is a Change until the Owner says so.

- Pick: without installed dependencies a missing bundled dependency reads `needs-fix`; it should read UNKNOWN, because a missing install is not a package fault.
- Pack: `verifyTarball` spawns `tar -xOf` once per file (quadratic in the file count). One extraction pass would fix it.
- Pick on npm 12 crashes (not reproduced on npm 10 with Node 24).
- Reports of Pick and Pack are bare JSON; they migrate into the SHARES `detail` field (list every consumer first).
- Docs sync: `SKILL.md` and `references/package-standard.md` are stale after CHG19 (REQ9 text, `kaalBuild.skill`, bundling, no symlinks).
- The vendored SHARES tarball under `vendor/` is stale.
- CHG20: the conformance suites (REQ18 to REQ20) and the self-check amendment (#4332).
- Confirm reads what npmjs holds itself, with `bind` folded into Confirm and an exported shared identity check (a library element), after rc.0.
- File and command work moves onto HOSTS once its rc.1 rows land (symlink, hard link, remove, rename, mode, binary output, one-pass tar).
- Eval of the packed PACKAGES artifact by the evaluator the Owner chooses, then Engineering's KAAL packages workflow (a WIRE needs the Owner's go).
