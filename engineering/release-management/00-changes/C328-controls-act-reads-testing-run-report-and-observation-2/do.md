# release/C328 DO: the tolerant readers (step (a) of the amended order)

PLAN: #3747 (merged, CPO-approved on its amended order). This DO is step (a) only: the readers. It changes no workflow and no Wiring; the backwards-compatible workflow WIRE (step b) needs the Owner's own separate authorization, and Testing C85 stays on HOLD until the adaptation is operational.

## What changed
- `05-src/phase/lib/cases-green.mjs`, `observationOf` (hold Act's reader): accepts a file with no `schema` field (what the assembler writes), `kaal-testing/observation@1` and `@2`; any other schema is read as no evidence (a reason, no `observed`). `evidence.intact === false` is no evidence: nothing may be read from it, a RED included (UNKNOWN, never verified empty). `evidence.execution.complete === false` leaves the observed map readable (a RED stands) with an `incomplete` sentence, so no PASS rests on it. In @2 `execution.complete` is execution only, so it is never read as integrity.
- `05-src/phase/assemble-observation.mjs`: unchanged. It passes a well-formed @2 `{ observed, evidence }` on as it is (T2267 proves it, including `intact` and `execution`) and still marks the catalog incomplete when the report does not name the asked files.
- Cases T2267, T2268, T2269 (those the PLAN's drafts named for the readers). T2266, the run step's exit handling, belongs to the workflow WIRE and is not delivered here.

## What this keeps
RED execution is distinct from invalid or missing evidence; UNKNOWN stays UNKNOWN; nothing becomes PASS or verified empty. Observation@1 still reads exactly as before (T2268), so these readers can be promoted before Testing C85.

## Engineering #2646 (Engineering C38, Hold Act reading the observation), checked against observation@2
Read from its head, not changed: its reusable workflow `packages/kaal-engineering/13-source/workflows/observe-cases.yml` has the same shape as `controls-act.yml`. Its `run-cases` job pipes `kaal-testing run ... > run-report.json`, so under the new Testing a RED (exit 1) or incomplete (exit 3) run ends the step before the report is uploaded, the same false absence of evidence C328 removes; and its observe job calls `observe-at`, which under C85 writes @2. Its Cases T1570 to T1572 and the file are Engineering's: this DO changes nothing there. Finding for Engineering: apply the same valid-report rule to its run step before C85 is promoted.

## Check
Cases of 05-src/phase and release/C103, C125, C135 and C328 pass on the DO merged with main (below).
