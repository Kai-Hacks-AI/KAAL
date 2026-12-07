---
name: kaal-guides
description: Author and review portable Agent Skills. Use when drafting or repairing SKILL.md, or checking a skill directory against the Agent Skills specification.
---

# KAAL GUIDES

Use the [Agent Skills specification](https://agentskills.io/specification) as the authority for skill format. Read the supplied skill directory before proposing a change. Check that `SKILL.md` names the skill and describes its purpose and when to use it. Keep the main instructions focused and place supporting files beside them as needed.

When developing a KAAL skill, propose the default in the [KAAL license policy](references/license-policy.json) and ask the Owner to confirm the license before setting it.

Run `npm exec --offline -- kaal-guides verify <skill-dir>` from the installed consumer with the upstream `agentskills` executable on PATH. The command ends with a `kaal-shares/result@1` line and exits by the SHARES contract (`kaal-shares help` describes it). Report the format verdict and any separate warning about a declared license that differs from the KAAL default. To repair a format finding, make the smallest change that preserves the skill's purpose and rerun verification.

To evaluate guidance quality, follow the [skill evaluation guide](references/evaluating-skills.md).
