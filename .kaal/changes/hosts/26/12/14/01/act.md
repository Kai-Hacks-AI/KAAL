# ACT - HOSTS CHG28: provenance reports its source; the readiness record states rc.1 and rc.2

This retrospective covers [CHG28](../../../../../../../packages/kaal-hosts/02-changes/CHG28/plan.md): PLAN [#5116](https://github.com/Kai-Hacks-AI/KAAL/pull/5116) and DO [#5122](https://github.com/Kai-Hacks-AI/KAAL/pull/5122). `observeProvenance` now also reports `source` for each attestation: the address, the commit and the run the SLSA statement names, exactly as stated, `null` when none is stated or the value is not a string, and never compared (REQ22; TC96 extended, TC99 GREEN). The readiness record states rc.2 as the next version and not authorized, the rc.1 publication facts and evidence, and the retrospective rc.1 tag as a correction apart from the original publication (TC100 and the older TC41 GREEN).

## Liked

- The CPO's boundary held: HOSTS observes and compares nothing. Whether the provenance commit may differ from the tag target is the caller's, and the evidence assessment showed that it does (`19cd5309` against `beac57bd`).
- The facts the record expects are read from the authorization file by the Test Case, never copied into it.

## Learned

- A provenance can name the dispatch commit and not the source commit. A gate that compares them blindly refuses a legitimate release; the relation (ancestry and a reproduced artifact) has to be established separately.
- The stopgap that read only the packument could not see the repository, workflow and commit: those are public only inside the attestation bundle. Reading the bundle (REQ22) is what makes them observable.
- Piloting an eval task with a reference solution before the PLAN merges found that the commit part of the provenance task was not satisfiable until this Change. A pilot shows what a definition cannot yet ask.

## Lacked

- Controlled evidence that the corrected path passes a real Confirm. No Confirm has run since 2026-12-10.
- Observation of an rc.2 attestation: nothing is published, and the verifier wiring is the consumer's.
- The commit part of the RH3 `provenance` task has not been piloted; it can be now.

## Longed For

- Engineering's tag gate and the Confirm comparison built on `source`, with the relation between source and dispatch commit decided by Engineering and PACKAGES.
- The Owner's naming of the rc.2 source commit, so RH3 can be pinned.

## Closed

The Change is closed on main by its DO. This ACT grants no release authorization: no source commit, tag, staging, WIRE, evaluation run or publication is given here, and rc.2 stays on HOLD.
