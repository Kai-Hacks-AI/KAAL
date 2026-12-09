# PLAN - kaal-shares CHG7: the independent eval round of the rc.0 artifact (RH3)

## Why

The release plan (CHG5, BLK8) needs an independent evaluation of the exact rc.0 artifact before the Owner can authorize it. Main already has the model: BOOTS RH2 (`evals.json` in agentskills.io form plus the KAAL marker `RH<n>.md`). SHARES follows it and invents nothing new. SHARES has its own earlier external eval (RH2, run 261205-02, on the pre-CHG4 build); RH3 is the round on the artifact that will ship.

## What

- The definition `20-learnings/rehearsals/RH3/evals.json` and the marker `RH3.md` (delivered by the DO, so the Case is RED in the PLAN; the draft text is attached to this PLAN for review at `/mnt/project-files/shares/rh3-draft/`): question, arms P, A and B, the exact-artifact rule (digest recorded by the evaluator, never a committed tarball), the UNKNOWN rule, finding classification, and one row per SHARES target (REQ1 to REQ19, NFR1, by guid).
- No tarball, zip or other binary in any PR of this round.
- The DO evidence PR (ours, Kai 12-08: "you raise, evaluator uses, no zip in it") holds the run instructions and the empty `runs/` place. The external evaluator uses that PR, runs the eval and delivers its results with no zip. SHARES commits the delivered results unedited as the run record, with the evaluator's stated identity and the exact digests. The evaluator does not commit its own record. Integrity (Owner confirmed 12-08): the evaluator delivers every result and evidence file with an evidence manifest (per-file sha256, source revision, exact artifact digest, definition digest, evaluator identity) and posts the manifest's sha256 as a comment under its own GitHub identity on the evidence PR; SHARES commits files and manifest byte for byte, and each file is verified against the manifest and the manifest against the comment; any mismatch, any file outside the manifest or a missing comment makes the record UNKNOWN. The RH3 definition is committed and reviewed in the DO PR before any run. This replaces CHG5 F2 as amended by #4335; CHG5 is amended to match in the same round (#4504).
- Check, then CPO check, then the ACT. Promoting takes the collector `kaal/eval/shares` to main as one promotion.

## Current and target

| Gap | Current (main) | Target | Case |
|---|---|---|---|
| [GAP22](gaps/GAP22-no-release-artifact-eval-definition.md) | No definition of the release-artifact eval. | `RH3/evals.json` has one row per SHARES target, three arms, the UNKNOWN rule and the classification, and no binary files. | TC439 (change) |

TC439 is RED today. It reads the repository only (observation, not wording).

## Where

`packages/kaal-shares/20-learnings/rehearsals/RH3` and this Change. No source, Skill or package change, so the artifact digest is unaffected. No requirement is added.

## Risks

- The final digest exists only after the evaluator's Pick and Pack from the source commit; until then the PLAN names the rule, not the value. A CHG6 DO (Case move) that lands first changes no shipped file.
- Independence rests on the unedited content and the stated identity of the evaluator, not on commit authorship. A record SHARES changed, or without the identity or the exact digest, is UNKNOWN.

## Out of scope

Running the eval, the tag, the Owner's authorization, the publication (CHG5 BLK9 to BLK13). No WIRE and no publication is authorized by this PLAN.
