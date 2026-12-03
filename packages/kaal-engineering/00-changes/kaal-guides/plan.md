# PLAN - KAAL GUIDES

## Why

Establish the rules for how KAAL works with agents. KAAL BOOTS owns the foundational concepts of Capabilities, Agents, Skills and Expectations. KAAL GUIDES owns the rules for working with them.

## What

Start with guidance for authoring and reviewing skills using the authoritative Agent Skills specification at agentskills.io. Later work covers `AGENTS.md` conventions, responsibilities, boundaries and autonomy, and delegation, handovers and escalation.

## Where

Use the emerging KAAL package standard under `packages/kaal-guides/`. The package is private (`"private": true`) and has no dependencies on other KAAL packages. For minimum BASS, `AGENTS.md` points to one portable `skills/kaal-guides/SKILL.md`.

## Test Case

Give fresh agent sessions the same task of fixing a sample skill with invalid frontmatter, one with the guide and one without it. Validate the guide and the resulting skills against Agent Skills, and record which runs fix the issue.
