# Skill script contract: Architecture

Each element names, in brackets, the Requirements it answers.

- **core/A75** [core/F147, core/F148, core/F149, core/F150, core/N36]: The contract has two parts that say one thing. `payload/core/Skill-Script-Contract.md` is the Definition, which is what a capability's author and agent read. `src/skill-script-contract.ts` is `judgeScriptReport`, which is what a Case or a check applies to an observed run. The Definition is the source: the judge states each rule once and cites the Definition's rule number in its finding, so the two cannot drift without a Case failing. The judge never runs a command, reads a file or imports a package.

## Where each rule is enforced

| Rule | Checked by |
| --- | --- |
| 1 name, location, one command per file | Engineering's layout check over the package's `skills/<skill>/scripts/`, and `judgeScriptReport` for the name |
| 2 pure function plus command | a capability's own Case (the function is imported and called with data) |
| 3 exit codes, 4 JSON and verbose | `judgeScriptReport`, on a run that the capability's Case or Engineering's check performs on a small fixture |
| 5 reads through Hosting, no git | Engineering's control that no direct git call sits outside Hosting (engineering/C70) and its Hosting-read check |

## Design questions

| Question | Recommendation |
| --- | --- |
| **Q1.** Which Engineering check enforces it? | **A new check beside `check-layout.mjs`** in `kaal-engineering`'s Skill (Engineering owns consumer compliance and Placement). It runs each command a package declares on a fixture the package supplies, applies `judgeScriptReport`, and is a ratchet over the set of scripts that do not conform today, so the known set only shrinks. Core ships the judge, not the check. This is a recommendation for Engineering to decide in its own PLAN. |
| **Q2.** Why not exit 1 for both a finding and `UNKNOWN`? | **Because the verdicts are three.** An agent must tell a failed judgment (1) from an input it could not read (2), as the rest of KAAL does. The delivery view proposed 1 for both: this PLAN proposes 0, 1, 2 and asks the CPO. |
| **Q3.** Does the contract make a capability depend on Core? | **No.** A capability's Case runs its own command and may apply the judge from Core as a dev tool, or Engineering applies it from outside. The command's package imports nothing from Core. |
| **Q4.** Why a Definition and a judge, not only one of them? | **Hard alignment is an interface verified by a Case (D12).** The Definition is the expectation an agent reads, the judge is the verification, and each alone leaves the other unproved. |
| **Q5.** What of the six Controls shims and the other existing scripts? | **They are the first ratchet entries.** Controls applies the contract in its own Change (Controls takes the exemplar shape per the delivery view). Core rewrites none. |
