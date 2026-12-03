# PLAN - KAAL BOOTS

## Why

Give consumers a working KAAL bootstrap and one entry point for independently installed capabilities. Use `kaal-core`'s bootstrap behaviour as the starting point for its intended successor.

## What

`@kaihacksai/kaal-boots@0.0.1-rc.0` is a public npm package with no dependencies on other KAAL packages. It owns the definitions of Capabilities, Agents, Skills and Expectations. `kaal init` bootstraps a consumer, and `kaal` can invoke an explicitly selected, independently installed capability through its declared entry point. Each capability owns its operations. KAAL GUIDES owns the rules for working with agents.

## Where

`packages/kaal-boots/` follows the emerging KAAL package standard. Bootstrap writes the foundation under the consumer's `.kaal/`. For minimum BASS, `.kaal/AGENTS.md` points to the bootstrap skill, which guides use of the `kaal` command.

## Test Case

Install the BOOTS tarball alone in a clean consumer. Run `kaal init` and find all four definitions from the installed agent instructions. Install KAAL TESTS separately and use the `kaal` entry point to invoke it and observe the result of one consumer test.
