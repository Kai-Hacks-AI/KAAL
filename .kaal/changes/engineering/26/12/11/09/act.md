# ACT - Engineering CHG51: the rows run TESTS through the entry its `bin` declares

This retrospective covers [CHG51](../../../../../../../engineering/.kaal/02-changes/CHG51/plan.md): PLAN [#5002](https://github.com/Kai-Hacks-AI/KAAL/pull/5002) and DO [#5007](https://github.com/Kai-Hacks-AI/KAAL/pull/5007), the promotion [#5021](https://github.com/Kai-Hacks-AI/KAAL/pull/5021), and two WIREs: [#5023](https://github.com/Kai-Hacks-AI/KAAL/pull/5023) installed `.github/scripts/tests-bin.sh` and [#5036](https://github.com/Kai-Hacks-AI/KAAL/pull/5036) installed the corrected `.github/workflows/kaal-guides.yml`. TESTS (BLK2 of its CHG13) needs the rows to reach it through the entry its `bin` declares, not through a source path, so a later move of TESTS changes one declaration. `tests-bin.sh` resolves that entry, both workflow sources call TESTS only through it, and item 12 of the workflow standard says so (permanent TC644). TC642, TC643 and TC644 are GREEN. After both WIREs landed on main, TC645, the supplier Case that TESTS TC708 names, ran against main and is GREEN 2/2: no installed workflow reaches into a package source path, and the entry resolved for the current TESTS runs.

## Liked

- TC645 reads the installed files, so it could not be GREEN before the WIREs; TC644 sees only sources and would have been. The prerequisite is shown, not claimed.
- The split into two WIREs (script first, then the workflow that calls it) kept each copy byte-identical to its source and each route judgement simple.

## Learned

- A script installed by one WIRE must exist on main before the workflow that calls it is wired; the second WIRE's own route and checks proved it.
- `tests-bin.sh` calls `packages-tool.sh` from its own directory, so the two scripts must travel together; a Case now covers it.

## Lacked

- `kaal-tests.yml` is not installed yet; it joins the standard when its own workflow Change is wired.
- No run of the installed `kaal-guides.yml` on a real pull request is recorded here; the first one after merge is the witness.

## Longed For

TESTS moves its sources under `13-source/` (its CHG13) without touching Engineering. Tell TESTS and the coordinator that TC645 is GREEN on main.

## Closed

The Change is closed on its collector `kaal/engineering/tests-through-bin`. TC645 GREEN on main after WIRE #5036.
