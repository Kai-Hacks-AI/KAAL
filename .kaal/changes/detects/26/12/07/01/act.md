# ACT - DETECTS owns the concept of a Defect (CHG1 PLAN and DO)

This retrospective covers the PLAN [#4147](https://github.com/Kai-Hacks-AI/KAAL/pull/4147), the DO [#4212](https://github.com/Kai-Hacks-AI/KAAL/pull/4212), the PLAN amendment [#4237](https://github.com/Kai-Hacks-AI/KAAL/pull/4237) and the aligning DO [#4243](https://github.com/Kai-Hacks-AI/KAAL/pull/4243) on the collector `kaal/engineering/kaal-detects-chg1`. It is DO authorization only: nothing was published, and no WIRE, permission or ruleset changed.

## Liked

The package stayed a small form with a read-only listing. A Defect is one record (`BUG<n>`, guid, granular `declares`, `side`) plus a `known-red.json`; the Case verifies the Defect guid and the Defect never names its Cases. DETECTS owns Defects and nothing of how an emergency change is carried out (Emergency Change mechanics belong to CHANGES). It executes and judges nothing, and its only dependency is SHARES (bundled from `vendor/`), so TESTS observes, CONTROLS judges and Engineering keeps the ruleset specifics. The two real Defects BUG1 and BUG2 were enough to find the form: declared elements must reach Cases and root files, and an inner element, not a whole file.

## Learned

- Review moved the concept three times toward neutrality: what DETECTS says about a hotfix is limited to the Defect (record, RED demonstrated before the fix, closure on GREEN evidence) and is independent of branch names and of where the record is stored (RED must be demonstrated before the fix, the delivery sequence is consumer policy), closure needs GREEN evidence and not only removed known-red entries, and the Skill must carry the concept (CPO, #4147).
- Ownership: DETECTS owns the Defect declaration, scope and evidence of existence (RED before correction) and resolution (GREEN after, known-red entries removed), regardless of Change strategy; emergency Change admission, permitted scope and isolation belong to CHANGES and reusable machinery to CONTROLS. REQ6 was split that way (#4237) and the built help, Skill, eval definition, README and AGENTS.md were aligned in #4243, with ids and guids unchanged.
- Open or closed is derived from evidence; the record has no status field and `readDefect` refuses one (Kai 12-07).
- A Defect states its `side` at triage (content, what is moved, or machinery, what is moving), and a declared side that does not match where the differing elements are is not a PASS.
- A shared Case fixture written before a PLAN amendment can go stale: the fixture lacked `side` after REQ1 changed, and the DO fixed it without changing a criterion (disclosed in #4212).
- A package that builds with `tsc` needs `--outDir`; without it the compiler emits JavaScript into `13-source`.

## Lacked

- CI evidence. The check "KAAL tests - verify packages" shows 8 of the 9 target Cases RED on #4212 because the job does not build `dist`, which these Cases reach; they are all GREEN locally after the declared build (Node 24, 9 pass, 0 fail; BLK1 GREEN). Building is the consumer's concern, not a PACKAGES responsibility: Engineering plans to build each package before observing it, in a `.github` WIRE that needs Kai's go. The check is not required on a collector.
- A run of the Skill eval. `evals/evals.json` is defined and checked for shape (REQ8); that an agent applies the Skill is evidence from an eval run (REVIEWS, GUIDES), not yet done.
- A release-readiness record and a Pick and Pack through PACKAGES.

## Longed For

A real consumer: Engineering converting BUG1 and BUG2 to this format and reading them with `kaal-detects list`, CONTROLS supplying the admission and closure judgement, the promotion of this collector with its PLAN and DO together, and Kai's explicit go before any publication.

## Closed

The Change is closed on its collector. Nothing is claimed about `main` before the promotion. No npmjs publication, ruleset, permission or WIRE was done.
