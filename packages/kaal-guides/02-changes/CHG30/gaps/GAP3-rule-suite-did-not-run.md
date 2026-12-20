---
id: GAP3
guid: 791eeb60-6672-4a49-85c9-ab5bfc32c353
targets: [95b75376-4ce9-4154-b4f4-7de77cfb0df1]
---

# GAP3 - A rule suite that did not run is reported as an unavailable validator

When the rule suite exits without a result line, `checkRules` reports `the rule suite reported no results` and the command maps it to `VALIDATOR_UNAVAILABLE`. The child's error went to the inherited standard error. #5272 was misread from this result: the validator was available; the reporter had failed to load.
