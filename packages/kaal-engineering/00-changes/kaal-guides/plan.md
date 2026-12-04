# PLAN - KAAL GUIDES

## Why

Establish the rules for how KAAL works with agents. KAAL BOOTS owns the foundational concepts of Capabilities, Agents, Skills and Expectations. KAAL GUIDES owns the rules for working with them.

## What

Start with guidance for authoring and checking whether a supplied skill complies with the authoritative Agent Skills specification at agentskills.io. Use the upstream reference validator for the checks it covers. Later work covers `AGENTS.md` conventions, responsibilities, boundaries and autonomy, and delegation, handovers and escalation.

## Where

Use the emerging KAAL package standard under `packages/kaal-guides/`. The package is private (`"private": true`) and has no dependencies on other KAAL packages. For minimum BASS, `AGENTS.md` points to one portable `skills/kaal-guides/SKILL.md`.

## Test Case

Check KAAL GUIDES and the deployed KAAL TESTS skill against Agent Skills. Remove required frontmatter in a disposable copy and verify that the check reports the issue. Give fresh agent sessions the same repair task with and without the guide, then validate the results.
