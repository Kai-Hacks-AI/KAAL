---
id: REQ8
guid: d354bff7-4507-4406-8e92-8da53f1ed0f4
---

The package exposes one documented public check, `check(pkg)`, that reads a package and reports the conformance facts it found for the rules of REQ4 to REQ7. Each fact names the rule, the element, what was found and what the rule expects. The check reports facts only: it carries no verdict, no pass or fail and no status, so a consumer's Observer observes the facts and a Judge decides. It reads only, and never runs a Case. Its contract is documented in [the check component](../12-architecture/components/check.md).
