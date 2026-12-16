# Agent instructions (development)

This file guides agents that work on this package, in its source repository. The file that guides the agents that use the delivered package is [13-source/agents/AGENTS.md](13-source/agents/AGENTS.md), which Pick delivers as `AGENTS.md` of the package; do not copy this file into it.

- The Skill's source is [13-source/skills/kaal-tests](13-source/skills/kaal-tests/SKILL.md); its script is TypeScript and ships compiled. Build with `npm run build`, never by hand.
- To verify anything executable, or to read a test result, follow that Skill. Exit codes and help follow the SHARES contract (`kaal-shares`); do not restate them here.
