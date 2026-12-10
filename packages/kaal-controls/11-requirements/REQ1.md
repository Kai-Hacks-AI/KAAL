---
id: REQ1
guid: e96794de-0d80-46bd-a16f-7915ce22369d
---

kaal-controls ships its way of working as a Skill an agent can follow without any command. The Skill (`SKILL.md`, with `name: kaal-controls` and a `description` that says when to use it) teaches the four control types and when each applies:

- **direct**: tell what must be so, before the work (a standard, a rule, an instruction);
- **prevent**: stop what must not happen, at the point it would happen (a refused step);
- **detect**: find what is not as it must be, after the fact, from observed evidence (a deterministic validation of a report against explicit rules);
- **correct**: put right what was found, and show it is put right.

It says that CONTROLS directs, prevents, detects and corrects, and is not a judge: where it validates, it does so deterministically against explicit rules, never by discretion. It acts on what it is given and never runs or observes; GREEN evidence needs a successful execution; missing or incomplete evidence is UNKNOWN and never a pass, and that an established failure is not hidden by unrelated missing evidence. It says that a failing row names the verdict and points to this Skill, and that the pointer guides the investigation and never authorizes remediation. It names `detect` as the one command of this minimum and the other three types as later.

The Skill carries one worked example in `references/worked-example/`: three input files (`pass.json`, `fail.json`, `unknown.json`) that `kaal-controls detect required` reads on standard input and answers PASS, FAIL and UNKNOWN. The Skill's text is guidance, so this requirement is verified by its structure and by running its example, not by its wording. Whether an agent actually follows it is claimed only after an agent rehearsal (GUIDES owns the eval standard, REVIEWS the run), which needs the Owner's separate go; none is authorized here.
