# ACT - SHARES CHG7, the independent eval round of the rc.0 artifact (RH3)

This retrospective covers [SHARES CHG7](../../../../../../../packages/kaal-shares/02-changes/CHG7/plan.md): the PLAN [#4503](https://github.com/Kai-Hacks-AI/KAAL/pull/4503), the CHG5 amendment [#4504](https://github.com/Kai-Hacks-AI/KAAL/pull/4504) (who commits the evaluator's results and how they are attested), and the DO and evidence PR [#4511](https://github.com/Kai-Hacks-AI/KAAL/pull/4511), frozen by the CPO at commit `89430972`, with the evaluator's run `261208-01` committed at its head. The backlog PR [#4522](https://github.com/Kai-Hacks-AI/KAAL/pull/4522) records the Owner's disposition of finding F1. The Owner decided: we raise, the evaluator uses it, no zip; the evaluator attests a manifest; the evaluator's stated identity and the manifest hash are enough; rc.0 ships as evaluated. Nothing here claims anything about `main`, and no execution or publication is authorized by it.

## Liked

The round order held: collector from main, PLAN, CHG5 amendment before the PLAN relied on it, DO as an evidence PR kept open, the CPO's separate evidence review. The CPO's four review rounds on the definition found real defects before any run: no binding of the definition to hashes, no map from tasks to the 20 targets, no rule to rehash the tarball, and common prompts that told arm A to use the Skill. All were fixed before the freeze. The evaluator's pin matched byte for byte what Pick and Pack gave twice from a fresh checkout (tarball sha256 `6888600d…e501`, also the value in the earlier #4358 evidence).

## Learned

- Independence needs an attestation that binds all the evidence, not a narrative report. A manifest with per-file digests, a comment with its sha256 and a byte-for-byte commit let us verify 130 of 130 files, none outside the manifest, and the same tree hash as the evaluator's commit.
- The evaluator's GitHub identity is the Owner's account, because it authenticates through the Owner's OAuth. The attestation rests on the stated identity (Antigravity remote agent) and the manifest hash. The Owner accepted this explicitly, since he has two accounts.
- A Case that scans only `libs/` and `scripts/` for a retired verb cannot see a shipped definition in `references/`. The evaluation found F1, the retired `kaal-shares check` in `references/external-eval.json`, which CHG4's own Cases missed.
- Arm A found the Skill in `node_modules`, so at N=1 the arms did not differ and the contrast measures discoverability, not the Skill's added value (CPO).

## Lacked

- The PLAN reached its collector by a direct push, not through a PR (my mistake; the Owner accepted it as pushed, and the collector was then reviewed through #4466 and #4503). A collector must be created from main first, with the PLAN on its own branch.
- Ten of the 20 targets have no agent task, so arms A and B read UNKNOWN for them (F3). Only arm P observes them.
- The isolation of the evaluator's sessions was limited by its harness (F4); the Node 24 requirement for Pick, and `dist/` resolution for arm P, are environment notes.

## Longed For

A future eval that compares the actual absence of the Skill with its presence, separately from guidance (CPO). A Case that reads the whole shipped Skill (`SKILL.md`, `references/`, `evals/`) for retired verbs. Agent tasks for the ten uncovered targets, or an explicit decision that they stay arm-P only.

## Handed over

- Result of `261208-01` (N=1, reported by the evaluator, verified by hash): arm P 20 of 20 GREEN; arms A and B 8 of 8 agent cells GREEN; ten rows UNKNOWN for A and B. Findings: 0 release-blocking; F1 non-blocking; F2 to F4 informational. The artifact is `@kaihacksai/kaal-shares@0.0.1-rc.0`, source `68816c59`, tarball sha256 `6888600d4f24af2d76aeaa62b7f97a7d730754ed8fffdfc90a20c6177d01e501`, Skill digest `c56a52ae…0f19`.
- **F1 is in the rc.1 scope** (Owner, 8 Dec), with the retired-verb Case, in `packages/kaal-shares/01-backlog/backlog.md` (#4522). rc.0 ships as evaluated.
- The release plan [CHG5](../../../../../../../packages/kaal-shares/02-changes/CHG5/plan.md) continues: BLK8 now has its evidence; the Owner's disposition of findings and authorization of the exact digest (BLK9), the tag, Kai's manual publish and Confirm are not done and not authorized. The evaluator reports and never accepts.
- Promoting takes the collector `kaal/eval/shares` to main as one promotion, after a freshness SYNC.
- #4511 merges into the collector as a merge commit, not a squash, so the frozen definition commit `89430972` and the evidence commit `e5c30cac` stay reachable. The main merge queue squashes, so on main those commits exist only through the collector branch `kaal/eval/shares`: keep that branch and do not delete it after the promotion.

## Closed

The RH3 round is closed on the collector when this ACT merges: PLAN, DO and evidence reviewed by the CPO, finding F1 dispositioned by the Owner. Release authorization is separate and open.
