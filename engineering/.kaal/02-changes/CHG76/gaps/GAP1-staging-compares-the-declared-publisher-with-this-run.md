---
id: GAP1
guid: ba49fa15-554c-485f-8cef-9530d1d49be4
---

# GAP1 - staging goes ahead without comparing the declared publisher with this run

**Current (main):** prepare publishing records the authorization's `trustedPublisher` beside the preflight facts as `AT_STAGE` and judges nothing about it. A staging run can begin under an authorization that declares another repository, another workflow, another ref, or no publisher at all. The mismatch shows only when npm refuses at stage, or at Confirm after publication. PACKAGES Ship (CHG38, REQ37) refuses an undeclared or unknown publisher, but it has no way to know which run it is in.

**Target:** in stage mode, before anything is installed, read from the registry, picked, packed or staged, the four parts the authorization declares (`provider`, `repository`, `workflow`, `ref`) are compared with the same four parts stated in `publishing.json` (`github.*`) and with this run's own execution context:
- `GITHUB_ACTIONS` is `true` for the provider `github-actions`;
- `GITHUB_REPOSITORY` for the repository;
- the workflow file and ref named in `GITHUB_WORKFLOW_REF`, which must agree with `GITHUB_REPOSITORY` and `GITHUB_REF`.

The comparison is exact equality of JSON text. A part that is missing, whitespace, differently cased, not text, or different is FAIL, naming the part and both values, and every failing part is named in one run. publishing.json that does not state a part is FAIL. A run whose own variables contradict each other is FAIL. A context that cannot be read is UNKNOWN. Both stop staging. Confirm mode is not judged here.

A declaration only: no status and no Test Case pointer.
