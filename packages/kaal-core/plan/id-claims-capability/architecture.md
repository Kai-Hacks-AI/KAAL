# Id claims for ids unique per capability: Architecture

Each element names, in brackets, the Requirements it answers.

- **core/A72** [core/F141, core/F142, core/F143, core/N35]: `src/id-claims.ts` takes no new input for the judge. A kind is per capability when its `from` value is a map of capability to number, and the adopter's data says who has adopted. For such a kind the claim identity is capability, kind and id, and a claim file is `<capability>-<kind>-<id>.json`. For every other kind nothing changes.
- **core/A73** [core/F144, core/F145]: `nextClaim` takes an optional fourth input, the capability, and `claimIndex` is a new pure function. The index is a view over the claims, so it cannot drift from them and needs no file of its own.
- **core/A74** [core/F146]: `idClaimLane(folder, scope)` takes an optional second input, `"shared"` (default, the row of core/C251) or `"capability"`. The two name patterns, `^([a-z]+-[1-9][0-9]*)\.json$` and `^([a-z]+-[a-z]+-[1-9][0-9]*)\.json$`, cannot match one file name.

## Design questions

| Question | Recommendation |
| --- | --- |
| **Q1.** Is a derived index enough for D8's "mandatory index per capability"? | **Yes.** The claims are the index; `claimIndex` is its read. A stored index would be a second reservation store that can disagree with the claims. The Owner may want a stored one for speed, which is a later Change. |
| **Q2.** Why must the name carry the capability here and not for a shared kind? | **Because uniqueness is the file name.** A shared kind is unique across capabilities, so the name is `<kind>-<id>`. A per-capability kind is unique within one, so two capabilities may hold the same number and the path must differ. |
| **Q3.** How are existing ids handled? | **As legacy.** Each adopting capability's first claimable number sits above its highest id in use on any branch. Nothing is back-filled. |
| **Q4.** What if a capability has not adopted? | **Its uses are not judged and a claim by it is a mismatch.** Adoption is explicit and part of adopting claims, never a prerequisite for a standalone product (D10, D12). |
| **Q5.** One lane row or two? | **Two, by name.** The lane's table is one entry for each kind of payload; a per-capability row is data like the shared one, and the patterns cannot overlap. Whether the lane takes two rows from one folder is Release's judgment. |

## Effects outside Core

| Change | Owner | Why |
| --- | --- | --- |
| The claim folder, the list of per-capability kinds and each capability's first claimable number | Engineering | The consumer adaptation of this repository. |
| The lane's table, judge and activation | Release | The row is data; activating the lane is the Owner's go. |
| The control that runs the judge on a Change, and the guidance to claim before using an id | Change | It owns the Change folder and the guidance. |
