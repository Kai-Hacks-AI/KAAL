# RH3 run 261213-01: prepared, not run

This folder prepares the run and holds **no results**. Neither the consumer demonstration nor the cells run until the Owner authorizes each, separately and in that order: the demonstration first; only if it passes, the twelve cells. The evaluator is the Owner's choice and is not named here.

## What is pinned

| | |
|---|---|
| **Target**: source commit `M` | `62cfef8dac556cdffaee5dbdf0353d1ef449441a` (main, "Promote GUIDES CHG24: the publishable manifest (#5105)") |
| Target content digest | `sha512-48TxGCokz/wRcRQEECPYv1EDmcu04BKmhSoGWM2dCJow6d1pXzWSoq1iQMPS7YXHX0YDsP0JSIVm4T/7WpCZnw==` |
| Target tarball digest | `sha512-+Z0+WzHGaCoF/e+zBMnelbDIKmlaJ8f5NRkWGRVSQoNYxDXPms0tVI+lp6UWpjJ67DzjZhhy4PXmcT48JebJzw==` |
| **Instrument**: commit | `db9647ef757ab5a5246c3a7d70d484e45ee5d1c8` (collector `kaal/guides/rh3-targeted-eval`, DO #5111: the development GUIDES that carries the targeted standard, and not part of the target) |
| Earlier evaluation | RH2, run `261212-01`, pull request #5027 at head `44dccf4ddfe930cf744c332768f904b79ee2aef0`, Owner acceptance [comment 7671314457](https://github.com/Kai-Hacks-AI/KAAL/pull/5027#issuecomment-7671314457) |

Both are pinned independently, and the evaluator changes neither. The evaluator builds the target itself (PACKAGES Pick and Pack of `packages/kaal-guides` at `M`), checks **both** digests and **never re-pins**: on any difference it stops and reports to GUIDES. Building it twice at `M` gave identical digests (evidence: `/mnt/project-files/guides/rc0/M-62cfef8d/`). The instrument is run from source at its commit (`kaal-guides verify eval <RH3 folder> --definition` is PASS with `TARGETED_NOT_FULL`) and recorded as `instrument.commit` in `run.json`.

## The RH2 evidence reference, validated

Checked at head `44dccf4d` of #5027: `runs/261212-01/run.json` is complete, records `definition` RH2 (guid `32c5b19c-5b53-495e-9353-38ac56d70e8f`), the digests equal RH2's pins (`sha512-8XoSXy7I...`, `sha512-fRLT9KFT...`), source commit `b954d221...`; 150 files under `runs/261212-01/`; rescoring rounds r1, r2 and r3 with `provenance.json` and `summary.json`; the Owner's acceptance comment names that head. #5027 stays a permanent draft and is never merged. The CPO validates it before the run, as he asked.

## The floor (RH2, rescoring round r3, assertions passed per cell, three repeats)

| Arm | Task 1 (of 4) | Task 2 (of 5) | Task 3 (of 5) |
|---|---|---|---|
| bare (control) | 4, 4, 4 | 4, 4, 4 | 5, 5, 5 |
| agents | 4, 4, 4 | 4, 4, 4 | 5, 5, 5 |
| skill | 4, 4, 4 | 4, 5, 5 | 5, 5, 5 |
| script | 4, 4, 4 | 5, 5, 5 | 5, 5, 5 |

The qualification floor is the lowest of the three repeats for the arm and task: 4 on task 1 for all three arms; on task 2, 4 for `agents` and `skill` and 5 for `script`; 5 on task 3 for all three. Bare is a control only. RH2's Bare already matched the other arms on these counts, so a "no gain over Bare" report on the assertions is expected and goes to the Owner either way; it does not change the qualification.

## What is prepared

- `manifest.json`: run id, the definition's digest (`../../evals.json`, byte for byte), the pins, the instrument and the earlier evaluation, and the 12 cells: 4 arms (bare, agents, skill, script) x 3 tasks x 1, in that order. Each cell is a fresh session, and each is `<arm>/<task>/` as the definition gate reads a run of one repeat.
- `prepare.ts`: `node prepare.ts --check` verifies the pins; `node prepare.ts <tarball> <new folder>` rehashes the tarball, checks both digests and builds the isolated work folder of every cell (`<arm>/<task>/work`, plus `prompt.txt`). RH2's `prepare.ts`, with the cell layout for one repeat. It runs no agent and scores nothing.
- `../pilot/`: RH2's final scorer (all three corrections), byte for byte. `node pilot/run-pilot.ts <tarball>` with the target tarball is `ok: true`.

## Delivery checks (the demonstration, first)

No agent performs them; they share one execution with the consumer demonstration of the readiness record and each outcome is recorded for the demonstration and for RH3 separately in `delivery.json` beside `run.json`: a fresh consumer outside the repository installs the exact tarball and the published SHARES (registry origin read from the consumer's lockfile); the delivered files equal the Pick list; the file-by-file comparison with the RH2 artifact (only `package.json` and `identity.json` differ; anything else an agent reads stops the run); `help`, a valid Skill (PASS, exit 0), an invalid Skill (FAIL, exit 1), a missing path (not PASS).

## For the evaluator

Independent of GUIDES development; **does not modify the definition, the scoring, the artifact or the instrument.** Follows the Evaluator chapter of `../../RH3.md` (which applies RH2's unchanged): the scorer and a blind second grader per cell, the agents' work kept under `runs/261213-01/<arm>/<task>/work/`, model and runtime recorded as exposed or UNKNOWN, results only in `runs/261213-01/` of its results commits, `run.json` recording the observed digests, `instrument.commit` and `targeted: { against: "RH2", equivalentToFull: false }`. A missed qualification criterion is a HOLD for the Owner, never an automatic rejection or acceptance. A targeted result is not equivalent to a full evaluation.
