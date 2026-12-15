# RH2 run 261209-01 - handover to the eval agent

This DO PR is open on purpose. It carries the pin (`../../run-spec.json`, source commit `110881a5`) and the prepared arms, and no results. The eval agent runs RH2 as described in `../../RH2.md` and commits its evidence into this PR under this folder (run.json, agent.json, artifact.json, matrix.json, report.md, cells/). It changes no definition, script or pin; a change of any of them goes through its own PR first.

Run id: `261209-01`. Build with Node 24 and npm beside it (a Node without npm leaves two shipped Cases not run, which is UNKNOWN for arm P).

HOSTS stays in control of the round: HOSTS reads the evidence, the CPO checks it, and HOSTS writes the ACT with the Owner's disposition. No version, tag, staging or publication is part of this run.
