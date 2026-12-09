# ACT - SHARES CHG6, solution requirements and Cases move out of the Changes

This retrospective covers [SHARES CHG6](../../../../../../../packages/kaal-shares/02-changes/CHG6/plan.md): the PLAN [#4466](https://github.com/Kai-Hacks-AI/KAAL/pull/4466) and the DO [#4526](https://github.com/Kai-Hacks-AI/KAAL/pull/4526). The Owner's rule is that change Cases and solution Cases are distinct: a Change holds change Cases only (gaps, blocks) and dies with the Change; permanent requirements and their Cases sit in the solution tree beside their targets. Nothing here claims anything about `main`, and nothing is published.

## Liked

The move was checkable. The same 47 Cases ran before and after against a real Pick output with the rc.0 contentIntegrity: 45 pass and 2 RED (the CHG6 gap Case, as designed) before, 47 pass after. The 40 moved files kept byte-identical front matter (id, guid, verifies), and git saw 44 renames. The CPO accepted the two deviations within product intent, and the shipped artifact identity did not change.

## Learned

- The PLAN gave the CHG6 gap Case and its own text different shapes: it said each Change's `requirements.md` stays in the Change, while the Case forbade any `11-requirements` folder in a Change. The DO found it and moved `requirements.md` to the Change root. A PLAN's Case and its prose should be read against each other before approval.
- Four helpers (`support.ts` of CHG1 to CHG4) looked like one but had incompatible APIs, so "one shared support.ts" would have meant rewriting Cases. They stay as separate files beside the Cases, named like TESTS' `eval-support.ts`.
- Checking what main already does first would have shown the layout directly: TESTS, HOSTS, BOOTS and PACKAGES keep Cases flat beside their REQ documents.

## Lacked

- The four helpers are still not one module. A later Change can merge them if it also rewrites the Cases that use them.
- CHG1's `10-intent/intent.md` is solution truth that still sits inside a Change folder. TC437 does not see it, because it checks `11-requirements` only.

## Handed over

- The solution tree of SHARES is `packages/kaal-shares/11-requirements/` (REQ1 to REQ19, NFR1 and their Cases). `02-changes/CHG1..4` keep only plan, requirements index, gaps and blocks. This is what Engineering's KAAL shares workflow row needs: the whole changes folder can be excluded from `verify shares`.
- Promoting takes the CHG6 collector to main as one promotion, after a freshness SYNC. It changes no shipped file, so the artifact digests of rc.0 are unchanged.

## Closed

The Case move is closed on the collector when this ACT merges. The release authorization of rc.0 is separate and open.
