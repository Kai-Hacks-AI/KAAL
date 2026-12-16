# Agent instructions (development)

This file guides agents that work on this package, in its source repository. The file that guides the agents that use the delivered package is [13-source/agents/AGENTS.md](13-source/agents/AGENTS.md), which Pick delivers as `AGENTS.md` of the package; do not copy this file into it.

- The Skill's source is [13-source/skills/kaal-guides](13-source/skills/kaal-guides/SKILL.md); its scripts are TypeScript and ship compiled ([REQ6](11-requirements/req6.md)). Build with `npm run build`, never by hand.
- Run the Test Cases with `npm run test:source` and `npm run test:changes` after `npm ci`; they read the built package.
- Change the package through a PLAN, a DO and an ACT, in `02-changes/`. The requirements are in [11-requirements](11-requirements/), the intent in [10-intent](10-intent/intent.md).
- Command results, exit codes and help follow the SHARES contract (`kaal-shares`); do not restate them here.
