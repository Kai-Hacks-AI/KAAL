---
id: GAP3
guid: db181508-992c-48f3-8f7c-795609556a16
---

# GAP3 - a finding of the judge names a rule, a verdict and a reason in prose, and nothing an agent can follow without reading the judge's source

**Current (main):** a finding of the judge carries a rule, a verdict and a reason in prose; the result has no per-capability columns.

**Target:** every finding in the JSON carries: the standard item and a link to its line in the standard (`standard` = {item, link}), where it is (`where` = {file, job, step}, a field the judge does not know is null, never invented), what was expected, what was observed, and the owning capability (`owner`, or `engineering`, or null). The result also carries `capabilities` (per capability the columns workflow, conf, shape, lanes, other, and overall = the worst of every applicable item, an UNKNOWN never counted as green), `engineering` (the Engineering and unowned workflows with their verdicts) and `counts`, from which the table is rendered.

A declaration only: no status and no Test Case pointer.
