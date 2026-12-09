# ACT - Engineering CHG20: a pull request that changes SHARES is also judged on its head artifact

This retrospective covers [CHG20](../../../../../../../engineering/.kaal/02-changes/CHG20/plan.md): PLAN [#4367](https://github.com/Kai-Hacks-AI/KAAL/pull/4367) and DO [#4464](https://github.com/Kai-Hacks-AI/KAAL/pull/4464). The source `engineering/.kaal/wiring/workflows/kaal-guides.yml` now, when a pull request changes `packages/kaal-shares`, Picks and Packs the head SHARES with the same PACKAGES tool, observes it in a folder of its own (`kaal-shares-head-observer-report`), observes kaal-guides against that candidate after the base guard (`kaal-guides-candidate-observer-report`), and keeps `kaal-candidate-evidence.json` with the head SHA, the base SHA and the content integrity digest.

## Liked

- The base guard is untouched and runs first: main still defends the current quality, and the head shows the incoming quality, as separate artifacts bound to the commit and the digest.
- The Pick, Pack and extraction commands were run locally on `packages/kaal-shares` before the pull request, so the evidence step reads the field Pack really prints.

## Learned

- The CPO's question exposed what this Change does not do: in a joint promotion that adopts a changed SHARES contract the base guard still fails, by design, because it observes the head kaal-guides Cases against main's old SHARES. The head evidence does not make it green and was never meant to. An earlier message of mine implied the opposite and was corrected.
- Owner and CPO decision on the pull request: SHARES and GUIDES are promoted separately and no waiver is given, so the base guard of the GUIDES promotion sees the new contract on main.
- The collector was cut before CHG19 was promoted, so its source lacked CHG19's placement lines; the DO carried them so the file equals main's plus this Change.

## Lacked

- No live run: the head and candidate steps have not executed on GitHub. They run only once the workflow is installed.
- The head steps run only when kaal-guides is also affected (`touched`); a pull request that changes SHARES without affecting kaal-guides gets no head observation. The affected-packages rule is expected to include kaal-guides whenever SHARES changes, but this was not shown.
- `kaal-guides.yml` stays on the transitional list of the standard until CHG23 replaces it with the identify, prepare and verify shape.

## Longed For

A judgement that reads the head and candidate reports and states PASS, FAIL or UNKNOWN for a SHARES-changing pull request, without anyone reading artifacts by hand.

## Closed

The Change is closed on its collector. Nothing is claimed about `main` before the promotion. No `.github` file, ruleset or required check was changed. Installing the workflow is a WIRE and needs the Owner's own go on the exact pull request.
