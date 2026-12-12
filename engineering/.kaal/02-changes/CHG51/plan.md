---
id: CHG51
guid: b1df394e-5a2e-4884-901c-aa3425a7686b
---

# PLAN - Engineering's rows run TESTS through the entry its `bin` declares

## Why

TESTS CHG13 (REQ20) moves its sources under `13-source/` with a build, so the script at the old source path disappears. Its amendment 2 ([#4997](https://github.com/Kai-Hacks-AI/KAAL/pull/4997)) states the need as BLK2: Engineering's rows must run the built script the `bin` of TESTS declares and not the repository source path `packages/kaal-tests/skills/kaal-tests/scripts/kaal-tests.mjs`, or the move turns those rows red on main. The Owner decided: no temporary forwarder at the old path. Today seven lines call the source path: six in `kaal-guides.yml` and one in `kaal-tests.yml` (source in `engineering/13-source/github/workflows/`, and the installed copy of `kaal-guides.yml`). `tests-gate.mjs` and its Cases do not name the path; they read reports.

The CPO asks that the prerequisite is shown with the CURRENT TESTS, so it does not wait for CHG13: the declared `bin` of TESTS today is the source script itself, so resolving the declared entry works before and after the move.

## From

`kaal-tests.yml` and `kaal-guides.yml` run `node packages/kaal-tests/skills/kaal-tests/scripts/kaal-tests.mjs verify|observe ...`. No standard says how a workflow reaches a capability tool; PACKAGES is reached through `packages-tool.sh` (CHG29), TESTS by a path.

## To

1. A new script `engineering/13-source/github/scripts/tests-bin.sh [<root>]` (Engineering, beside the six): it reads the `bin` entry `kaal-tests` of `<root>/packages/kaal-tests/package.json`, and prints the absolute path of that file when it exists (exit 0). A missing `package.json`, a missing `bin`, or a declared file that does not exist prints `UNKNOWN (<why>)` and exits 2. It never falls back to another path: no source path, no forwarder. If the package declares a build (`scripts.build`), the script first runs `packages-tool.sh pick <package>` (the PACKAGES tool, CHG29) and resolves the `bin` against the `dist` of the Pick output; a failed Pick, or a Pick output without that file, is UNKNOWN (amendment 1: the approved item 2 requires the build, the first DO did not carry it).
2. `kaal-tests.yml` and `kaal-guides.yml` (sources) obtain the entry from `tests-bin.sh` once per job and run TESTS only through it, by a shell function named `kaal-tests`, so each call keeps its shape `kaal-tests verify|observe ...` and the earlier Cases that read the workflow sources (the locked-dependency install before the first call, and the rest) stay GREEN unchanged. A package that declares a build is built first through `packages-tool.sh pick` (CHG29); TESTS declares none today.
3. A new item 12 of the workflow standard: a workflow reaches a capability only through the entry its package declares (`bin`) or through its own Engineering script, never through a repository source path of the package. A permanent Case (TC644) verifies the standard on every workflow source of the folder, and TC644 guards the sources; the Case that verifies TESTS BLK2 operationally is TC645 (item 4).
4. The operational prerequisite is part of this Change, not only the source: after promotion, the corrected installed `kaal-guides.yml` is wired (one WIRE, copied from main, Kai's own go on its exact PR; `kaal-tests.yml` is not installed yet and joins with its own workflow Change). The ACT therefore waits for that WIRE, and the supplier Case TC645 is GREEN only then.

## Because

An entry a package declares is the one thing its consumers may rely on; a path into its sources is a reach-in that every move breaks. With the resolution in one script, a later move of TESTS changes one declaration, not six lines.

## Test Cases

[TC642](gaps/GAP1-tests-bin-resolves-the-declared-entry.case.test.ts) verifies [GAP1](gaps/GAP1-tests-bin-resolves-the-declared-entry.md), RED today (no `tests-bin.sh`). It runs the real script: against this repository (the CURRENT TESTS, prints the existing declared file), against a temporary tree whose `bin` points into a built `dist` (prints it), and the refusals: declared file missing, no `bin`, no `package.json`, each UNKNOWN with exit 2 and no fallback even when the old source path exists.

[TC643](gaps/GAP2-the-rows-run-tests-through-the-entry.case.test.ts) verifies [GAP2](gaps/GAP2-the-rows-run-tests-through-the-entry.md), RED today: the workflow sources call the source path. It reads `kaal-tests.yml` and `kaal-guides.yml` as data: the entry comes from `tests-bin.sh`, no literal source path of TESTS is left, and each call keeps the shape `kaal-tests verify|observe`.

[TC644](../../../13-source/github/workflows/tools-through-bin.case.test.ts) is a permanent Case verifying the standard STD1: no workflow source of the folder runs a package from a repository source path (`packages/<pkg>/skills/...` or `packages/<pkg>/13-source/...`). RED today for the seven lines above. It guards the sources for good; the verifying Case TESTS names in TC708 is TC645.

[TC645](gaps/GAP3-the-installed-rows-invoke-tests-through-the-entry.case.test.ts) verifies [GAP3](gaps/GAP3-the-installed-rows-invoke-tests-through-the-entry.md), RED today. It is the supplier Case TESTS TC708 names, in place of TC644 (which sees only sources and can be GREEN before the WIRE): it reads the INSTALLED workflows (none may reach into a package source path) and runs the entry `tests-bin.sh` resolves for the CURRENT TESTS (`help` exits 0, prints the TESTS command), so the prerequisite is shown operationally and with no dependency on CHG13. TC644 stays as the permanent source conformance Case.

Existing Cases stay unchanged and GREEN (CHG5, CHG8, CHG12, CHG26 and the workflows-folder Cases read these sources).

## Amendment 1

The CPO holds the DO (#5007): item 2 requires a package that declares a build to be built through PACKAGES Pick before invocation, and that must be demonstrated for a TESTS that has a build (CHG13) without waiting on CHG13. The resolution therefore lives in `tests-bin.sh` (To item 1 above, now with the build), so every row gets it with one function. Three tests are added to TC642 (GAP1): a fixture package with a build and a stub PACKAGES tool in the layout `packages-tool.sh` already supports resolves its entry from the Pick output and calls Pick once with the package folder; a failed Pick is UNKNOWN and the source tree is not used instead; a package without a build is not picked. RED today (the script does not exist in the collector). TC645 stays as it is.

## Out of scope

TESTS' own move (CHG13), any ruleset or variable, any WIRE other than the one of item 4, `tests-gate.mjs`, a temporary forwarder at the old path (Owner: none), the `KAAL tests` workflow's own shape (it keeps its transitional place in the standard's ratchet).
